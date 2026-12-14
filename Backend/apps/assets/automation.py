"""Business rules imported from the Bot-Qfind automation.

The bot workbook is an independent source.  Its selected equipment keys are
joined to the Q-Find indicators through the normalized ``Equipo`` value.
"""

from __future__ import annotations

import unicodedata
from pathlib import Path

import pandas as pd


class AutomationDataError(Exception):
    """The automation workbook cannot supply the selection."""


def normalize(value: object) -> str:
    if pd.isna(value):
        return ""
    text = unicodedata.normalize("NFKD", str(value))
    return " ".join("".join(char for char in text if not unicodedata.combining(char)).strip().upper().split())


def _column(frame: pd.DataFrame, *names: str) -> str | None:
    wanted = {normalize(name) for name in names}
    return next((str(column) for column in frame.columns if normalize(column) in wanted), None)


INCLUDED: dict[str, tuple[str, ...]] = {
    "G_SERTEC": ("CALDERA", "CHILLER", "COMPRESOR", "CONVEYOR", "SORTER", "SISTEMA DE AGUA", "CISTERNA DE AGUA", "SISTERNA DE AGUA", "TANQUE", "LOOP"),
    "M01P3": ("AGITADOR", "CALDERIN", "LLENADORA", "TUNEL"),
    "M14P1": ("DOSIFICA",),
    "QMEN": ("ENCELOFANA", "MINITUN", "TUNEL", "SELLAD"),
    "VACIO": ("TUNEL", "COMPRESOR", "ETIQUETADORA", "TANQUE MOVIL"),
}
EXCLUDED_G_MNF = ("ASCENSOR", "MALACATE", "FILTRO", "GRUA", "TERMOMETRO", "VALVULA")
EXCLUDED_G_ENV = ("ACTUADOR", "APLICADOR", "BASE RECTANGU", "CARRO ELEVA", "COLOR JUVENI", "CONTROL TEMP", "DESMANTELAD", "DESMOLDEADOR", "ELEVADO", "EMPUJADOR", "EXAMINAD", "SELLADO", "FORMATO", "MESAS INOX", "MEZCLADOR", "MOLDE", "MORDAZA", "OBSOLETA", "POLVO", "PROBADOR", "RED GAS", "RUBOR", "SET COMPLETE", "SISTEMA", "SOLENOIDE", "SOMBRA", "TRANSMISOR")
EMPTY_MARKERS = {"", "MISSING VALUE", "NAN", "NONE", "NULL", "<NA>"}
OPERATIONAL_STATUSES = {"OPER", "OPER CALI"}
EXCLUDED_WORKSTATIONS = {"CMMP1", "A01L2", "A01P2", "AO0L2", "A02P2", "A03L1", "CMLG", "J2600001", "M01P1", "M01SST", "M02P3", "M03P3", "M04P1", "M09P1", "M13P1", "M15P1", "MT0001"}


def selected_equipment_keys(path_value: str, sheet_name: str) -> set[str]:
    path = Path(path_value)
    if not path.is_file():
        raise AutomationDataError("No se encontró el Excel alimentado por Bot-Qfind.")
    try:
        frame = pd.read_excel(path, sheet_name=sheet_name, engine="openpyxl").dropna(how="all")
    except Exception as exc:
        raise AutomationDataError("No fue posible leer el Excel de Bot-Qfind.") from exc

    return selected_keys_from_frame(frame)


def selected_keys_from_frame(frame: pd.DataFrame) -> set[str]:
    equipment = _column(frame, "Equipo", "Equipo (código SAP)")
    return {normalize(frame.loc[index, equipment]) for index in selected_indices_from_frame(frame)}


def selected_indices_from_frame(frame: pd.DataFrame) -> set[int]:

    equipment = _column(frame, "Equipo", "Equipo (código SAP)")
    denomination = _column(frame, "Denominación de objeto técnico", "Denominación objeto")
    job = _column(frame, "Puesto de trabajo")
    if not all((equipment, denomination, job)):
        raise AutomationDataError("El Excel de Bot-Qfind requiere Equipo, Denominación de objeto técnico y Puesto de trabajo.")

    selected: set[int] = set()
    for index, row in frame.iterrows():
        equipment_key, name, position = normalize(row[equipment]), normalize(row[denomination]), normalize(row[job])
        if not equipment_key:
            continue
        is_selected = (
            (position == "G_LAB" and "CODIF" in name)
            or (position == "G_MNF" and not any(term in name for term in EXCLUDED_G_MNF))
            or position == "M12P1"
            or (position == "G_ENV" and not any(term in name for term in EXCLUDED_G_ENV))
            or (position in INCLUDED and any(term in name for term in INCLUDED[position]))
            or (position in EMPTY_MARKERS and any(term in name for term in INCLUDED["VACIO"]))
        )
        if is_selected:
            selected.add(index)
    return selected
