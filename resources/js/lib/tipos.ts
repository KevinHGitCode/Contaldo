export type Cliente = {
    id: number;
    nombre: string;
    documento: string;
    telefono: string | null;
    ciudad: string | null;
    cupo: number;
    plazo_dias: number;
    activo: boolean;
    saldo: number;
    vencido: number;
    mora: number;
    disponible: number;
};

export type Factura = {
    id: number;
    numero: string;
    emitida: string;
    vence: string;
    estado: 'pendiente' | 'parcial' | 'pagada' | 'anulada';
    mora: number;
    total: number;
    saldo: number;
};

export const EDADES = {
    'al-dia': { texto: 'Al día', color: '#3d9fe0' },
    '1-30': { texto: '1 a 30 días', color: '#e9a92f' },
    '31-60': { texto: '31 a 60 días', color: '#e0691f' },
    'mas-60': { texto: 'Más de 60', color: '#c22f3e' },
};
export type Edad = keyof typeof EDADES;

export const MEDIOS = { efectivo: 'Efectivo', transferencia: 'Transferencia', otro: 'Otro' };
export type Medio = keyof typeof MEDIOS;

export type Abono = { id: number; numero: string; fecha: string; factura?: string; medio: Medio; registro: string; valor: number; anulado: boolean };

export type Empresa = { nombre: string; nit: string; direccion: string | null; ciudad: string | null; telefono: string | null };

export const ROLES = { admin: 'Administrador', cobrador: 'Cobrador' };
export type Rol = keyof typeof ROLES;

export type Compartido = {
    usuario: { nombre: string; correo: string; admin: boolean };
    demo: boolean;
    aviso: string | null;
};
