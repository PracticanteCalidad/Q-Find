"""Excel-backed read model and business rules for Q-Find.

The spreadsheet remains the source of truth during this migration.  Keeping the
parsing here (instead of in a view) makes replacing it with a database later a
local change.
"""

from __future__ import annotations

import re
import unicodedata
from pathlib import Path
from typing import Any

import pandas as pd
from django.conf import settings
from django.core.cache import cache

from .automation import normalize as normalize_automation_key, selected_indices_from_frame

REQUIRED_COLUMNS = {
    "equipo": "Equipo",
    "campo_clasificacion": "Campo de clasificación",
    "denominacion": "Denominación de objeto técnico",
    "ubicacion_tecnica": "Denominacion de la ubicacion tecnica",
    "estado_calificacion": "ESTADO CALIFICACION (VIGENTE/VENCIDO)",
    "dias_calificacion": "DIAS CONTROL  RECAL",
    "estado_limpieza": "ESTADO VALIDACION",
    "dias_limpieza": "DIAS CONTROL  REVAL",
    "nombre_proceso_validacion": "NOMBRE DE PROCESO DE VALIDACION (INGRESO MANUAL)",
}


class AssetDataError(Exception):
    """The configured data source cannot be used."""


def normalize_text(value: Any) -> str:
    if pd.isna(value):
        return ""
    text = str(value).strip().lower()
    text = re.sub(r"\s+", " ", text)
    return "".join(char for char in unicodedata.normalize("NFD", text) if unicodedata.category(char) != "Mn")


def _column(df: pd.DataFrame, requested: str) -> str | None:
    target = re.sub(r"[^a-z0-9]+", " ", normalize_text(requested)).strip()
    for column in df.columns:
        current = re.sub(r"[^a-z0-9]+", " ", normalize_text(column)).strip()
        if current == target:
            return str(column)
    return None


def _number(value: Any) -> float | None:
    try:
        return float(str(value).strip().replace(",", "."))
    except (TypeError, ValueError):
        return None


def _has_content(value: Any) -> bool:
    return normalize_text(value) not in {"", "nan", "none", "nat", "n/a", "na"}


def _is_not_qualified(status: Any) -> bool:
    return "no calificado" in normalize_text(status)


def _is_qualified(status: Any) -> bool:
    return _has_content(status) and not _is_not_qualified(status)


def _is_not_validated(status: Any) -> bool:
    return "no validado" in normalize_text(status)


def _is_validated(status: Any) -> bool:
    return _has_content(status) and not _is_not_validated(status)


def _is_current(status: Any, days: Any, negative_terms: tuple[str, ...], positive_terms: tuple[str, ...]) -> bool:
    normal = normalize_text(status)
    numeric_days = _number(days)
    if not _has_content(status) or any(term in normal for term in negative_terms):
        return False
    return any(term in normal for term in positive_terms) or (numeric_days is not None and numeric_days >= 0)


def _to_records() -> list[dict[str, Any]]:
    path = Path(settings.QFIND_EXCEL_PATH)
    if not path.is_file():
        raise AssetDataError("No se encontró el archivo Excel configurado para Q-Find.")
    try:
        source = pd.read_excel(path, sheet_name=settings.QFIND_SHEET_NAME, engine="openpyxl").dropna(how="all")
    except Exception as exc:
        raise AssetDataError("No fue posible leer el Excel de Q-Find.") from exc
    source.columns = [str(column).strip() for column in source.columns]
    columns = {key: _column(source, label) for key, label in REQUIRED_COLUMNS.items()}
    missing = [label for key, label in REQUIRED_COLUMNS.items() if columns[key] is None]
    if missing:
        raise AssetDataError(f"Faltan columnas requeridas en el Excel: {', '.join(missing)}.")
    records: list[dict[str, Any]] = []
    for index, row in source.iterrows():
        item = {key: _value(row[columns[key]]) for key in REQUIRED_COLUMNS}  # type: ignore[index]
        item["id"] = int(index) + 1
        item["search_text"] = normalize_text(" ".join(str(item[key]) for key in ("equipo", "campo_clasificacion", "denominacion", "ubicacion_tecnica")))
        records.append(item)
    return records


def _value(value: Any) -> str:
    if not _has_content(value):
        return ""
    text = str(value).strip()
    return text[:-2] if text.endswith(".0") else text


def records() -> list[dict[str, Any]]:
    key = "qfind:assets:v6"
    cached = cache.get(key)
    if cached is not None:
        return cached
    indicators = _to_records()
    try:
        source = pd.read_excel(settings.QFIND_BOT_EXCEL_PATH, sheet_name="DATOS TRANSFORMADOS", engine="openpyxl").dropna(how="all")
    except Exception as exc:
        raise AssetDataError("No fue posible leer la hoja DATOS TRANSFORMADOS.") from exc
    source_columns = {
        "equipo": _column(source, "Equipo"),
        "campo_clasificacion": _column(source, "Campo clasificación"),
        "denominacion": _column(source, "Denominación objeto"),
        "ubicacion_tecnica": _column(source, "Denom.ubic.técnica"),
        "status_usuario": _column(source, "Status de usuario"),
        "activo_fijo": _column(source, "Activo fijo"),
        "codigo_ubicacion": _column(source, "Ubicación técnica"),
        "emplazamiento": _column(source, "Emplazamiento"),
        "indicador_abc": _column(source, "Indicador ABC"),
        "puesto_trabajo": _column(source, "Puesto de trabajo"),
    }
    if not all(source_columns.values()):
        raise AssetDataError("Faltan columnas de equipo, clasificación, denominación o ubicación en DATOS TRANSFORMADOS.")
    selected_indices = selected_indices_from_frame(source)
    by_equipment: dict[str, dict[str, Any]] = {}
    for indicator in indicators:
        identifier = normalize_automation_key(_value(indicator["equipo"]))
        if identifier:
            by_equipment.setdefault(identifier, indicator)
    result = []
    for index, row in source.iterrows():
        item = {field: _value(row[column]) for field, column in source_columns.items()}
        identifier = normalize_automation_key(item["equipo"])
        if not identifier or index not in selected_indices:
            continue
        match = by_equipment.get(identifier, {})
        for field in ("estado_calificacion", "dias_calificacion", "estado_limpieza", "dias_limpieza", "nombre_proceso_validacion"):
            item[field] = match.get(field, "")
        item["id"] = int(index) + 1
        item["automation_selected"] = True
        item["search_text"] = normalize_text(" ".join(item[field] for field in source_columns))
        result.append(item)
    cache.set(key, result, timeout=settings.QFIND_CACHE_TTL)
    return result


def dashboard(items: list[dict[str, Any]]) -> dict[str, Any]:
    total_equipos = sum(_has_content(item["equipo"]) for item in items)
    equipos_calificados = sum(_is_qualified(item["estado_calificacion"]) for item in items)
    unique_processes: dict[str, dict[str, Any]] = {}
    for item in items:
        key = normalize_text(item["nombre_proceso_validacion"])
        if key:
            unique_processes.setdefault(key, item)
    total_validaciones = len(unique_processes)
    validaciones_validadas = sum(_is_validated(item["estado_limpieza"]) for item in unique_processes.values())
    percentage = lambda value, total: round(value * 100 / total, 1) if total else 0.0
    return {"total_equipos": total_equipos, "equipos_calificados": equipos_calificados, "pct_equipos": percentage(equipos_calificados, total_equipos), "total_validaciones": total_validaciones, "validaciones_validadas": validaciones_validadas, "pct_validaciones": percentage(validaciones_validadas, total_validaciones)}


STATUS_GROUPS = {"operativo": {"oper", "oper cali"}, "almacenado": {"alma", "alma cali"}, "desmantelado": {"desm", "desm cali"}, "obsoleto": {"obto", "obto cali"}, "vendido": {"sold", "sold cali"}}


def filter_records(items: list[dict[str, Any]], search: str = "", qualification: str = "all", validation: str = "all", automation: str = "all", equipment_status: str = "all") -> list[dict[str, Any]]:
    if search.strip():
        query = normalize_text(search)
        items = [item for item in items if query in item["search_text"]]
    qualification_predicates = {
        "qualified": lambda item: _is_qualified(item["estado_calificacion"]),
        "current": lambda item: _is_current(item["estado_calificacion"], item["dias_calificacion"], ("no calificado", "no vigente", "vencido", "pendiente", "rechazado"), ("vigente", "calificado", "aprobado", "ok", "cumple")),
        "not_qualified": lambda item: _is_not_qualified(item["estado_calificacion"]),
    }
    validation_predicates = {
        "validated": lambda item: _is_validated(item["estado_limpieza"]),
        "current": lambda item: _is_current(item["estado_limpieza"], item["dias_limpieza"], ("no validado", "no vigente", "vencido", "pendiente", "rechazado"), ("vigente", "validado", "aprobado", "ok", "cumple")),
        "not_validated": lambda item: _is_not_validated(item["estado_limpieza"]),
    }
    if qualification in qualification_predicates:
        items = [item for item in items if qualification_predicates[qualification](item)]
    if validation in validation_predicates:
        items = [item for item in items if validation_predicates[validation](item)]
    if automation == "selected":
        items = [item for item in items if item["automation_selected"]]
    if equipment_status != "all":
        allowed = STATUS_GROUPS.get(equipment_status, set())
        items = [item for item in items if normalize_text(item["status_usuario"]) in allowed]
    return items
