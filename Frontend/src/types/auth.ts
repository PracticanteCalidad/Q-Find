export interface Permisos {
  es_admin: boolean;
  ver_gerencias: boolean;
  editar_gerencias: boolean;
  ver_areas: boolean;
  editar_areas: boolean;
  ver_estados: boolean;
  editar_estados: boolean;
  ver_tipos_automatizacion: boolean;
  editar_tipos_automatizacion: boolean;
  ver_automatizaciones: boolean;
  editar_automatizaciones: boolean;
  ver_monitoreos: boolean;
  editar_monitoreos: boolean;
}

export interface CurrentUser {
  sub: string;
  username: string;
  email: string;
  nombre: string;
  roles: string[];
  permisos: Permisos;
  token_exp: number;
}
