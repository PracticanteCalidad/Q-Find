from drf_spectacular.utils import extend_schema
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView
from django.http import HttpResponse
from openpyxl import Workbook
from io import BytesIO

from apps.common.pagination import StandardResultsSetPagination
from apps.common.responses import success_response
from .serializers import AssetSerializer
from .services import AssetDataError, dashboard, filter_records, records


class AssetDashboardView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(tags=["Q-Find"], summary="Q-Find dashboard indicators")
    def get(self, request: Request) -> Response:
        try:
            return success_response(dashboard(filter_records(records(), automation=request.query_params.get("automation", "all"))))
        except AssetDataError as exc:
            raise ValidationError({"source": str(exc)}) from exc


class AssetListView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(tags=["Q-Find"], summary="Search and filter Q-Find assets", responses={200: AssetSerializer(many=True)})
    def get(self, request: Request) -> Response:
        try:
            result = filter_records(records(), request.query_params.get("search", ""), request.query_params.get("qualification", "all"), request.query_params.get("validation", "all"), request.query_params.get("automation", "all"), request.query_params.get("equipment_status", "all"))
        except AssetDataError as exc:
            raise ValidationError({"source": str(exc)}) from exc
        paginator = StandardResultsSetPagination()
        page = paginator.paginate_queryset(result, request)
        serializer = AssetSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)


class AssetExportView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request: Request) -> HttpResponse:
        ids = request.data.get("ids")
        bulk = request.data.get("all_filtered") is True
        if not bulk and (not isinstance(ids, list) or not ids or len(ids) > 10000 or any(type(item) is not int or item < 1 for item in ids)):
            raise ValidationError({"ids": "Selecciona entre 1 y 10000 equipos válidos."})
        try:
            available = {item["id"]: item for item in records()}
        except AssetDataError as exc:
            raise ValidationError({"source": str(exc)}) from exc
        if bulk:
            filters = request.data.get("filters", {})
            if not isinstance(filters, dict) or any(not isinstance(filters.get(k, ""), str) for k in ("search", "qualification", "validation", "equipment_status")):
                raise ValidationError({"filters": "Los filtros no son válidos."})
            filtered = filter_records(list(available.values()), filters.get("search", ""), filters.get("qualification", "all"), filters.get("validation", "all"), equipment_status=filters.get("equipment_status", "all"))
            ids = [item["id"] for item in filtered]
        if any(identifier not in available for identifier in ids):
            raise ValidationError({"ids": "La información cambió. Actualiza la página y selecciona nuevamente."})
        workbook = Workbook()
        sheet = workbook.active
        sheet.title = "Equipos seleccionados"
        fields = {"equipo": "Equipo", "campo_clasificacion": "Campo clasificación", "denominacion": "Denominación objeto", "status_usuario": "Status de usuario", "activo_fijo": "Activo fijo", "ubicacion_tecnica": "Denom.ubic.técnica", "codigo_ubicacion": "Ubicación técnica", "emplazamiento": "Emplazamiento", "indicador_abc": "Indicador ABC", "puesto_trabajo": "Puesto de trabajo", "estado_calificacion": "Estado calificación", "dias_calificacion": "Días calificación", "estado_limpieza": "Estado validación", "dias_limpieza": "Días validación"}
        sheet.append(list(fields.values()))
        for identifier in dict.fromkeys(ids):
            item = available[identifier]
            row = [item[field] for field in fields]
            for field, fallback in (("estado_calificacion", "NO CALIFICADO"), ("estado_limpieza", "NO VALIDADO")):
                index = list(fields).index(field)
                value = str(item[field] or "").strip()
                if not value or value.casefold() in ("sin información", "sin informacion"):
                    row[index] = fallback
            sheet.append(row)
            for cell in sheet[sheet.max_row]:
                cell.data_type = "s"
        sheet.freeze_panes = "A2"
        sheet.auto_filter.ref = sheet.dimensions
        output = BytesIO()
        workbook.save(output)
        response = HttpResponse(output.getvalue(), content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        response["Content-Disposition"] = 'attachment; filename="equipos_seleccionados.xlsx"'
        return response
