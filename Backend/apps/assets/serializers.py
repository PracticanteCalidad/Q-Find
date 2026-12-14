from rest_framework import serializers


class AssetSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    equipo = serializers.CharField()
    status_usuario = serializers.CharField(allow_blank=True)
    campo_clasificacion = serializers.CharField()
    denominacion = serializers.CharField()
    ubicacion_tecnica = serializers.CharField()
    estado_calificacion = serializers.CharField()
    dias_calificacion = serializers.CharField()
    estado_limpieza = serializers.CharField()
    dias_limpieza = serializers.CharField()
    nombre_proceso_validacion = serializers.CharField()
