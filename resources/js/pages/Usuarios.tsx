import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Marco from '@/components/Marco';
import Ventana from '@/components/Ventana';
import { Boton, Campo, Etiqueta, Lista, Selector, Tabla, Titulo } from '@/components/ui';
import { ROLES, type Rol } from '@/lib/tipos';

type Usuario = { id: number; name: string; email: string; rol: Rol; activo: boolean; propio: boolean };

const Estado = ({ u }: { u: Usuario }) => <Etiqueta tono={u.activo ? 'bien' : 'neutro'}>{u.activo ? 'Activo' : 'Inactivo'}</Etiqueta>;
const Nombre = ({ u }: { u: Usuario }) => <>{u.name}{u.propio && <span className="font-normal text-suave"> (tú)</span>}</>;

export default function Usuarios({ usuarios }: { usuarios: Usuario[] }) {
    const [abierto, setAbierto] = useState<Usuario | 'nuevo' | null>(null);
    const activos = usuarios.filter((u) => u.activo).length;

    return (
        <Marco titulo="Usuarios">
            <Titulo detalle={`${usuarios.length === 1 ? '1 usuario' : `${usuarios.length} usuarios`}, ${activos} ${activos === 1 ? 'activo' : 'activos'}`} acciones={<Boton icono="mas" onClick={() => setAbierto('nuevo')}>Nuevo usuario</Boton>}>Usuarios</Titulo>

            <div className="mt-6">
                <Tabla
                    filas={usuarios}
                    clave={(u) => u.id}
                    columnas={[
                        { titulo: 'Nombre', celda: (u) => <Nombre u={u} /> },
                        { titulo: 'Correo', celda: (u) => <span className="text-suave">{u.email}</span> },
                        { titulo: 'Rol', celda: (u) => ROLES[u.rol] },
                        { titulo: 'Estado', celda: (u) => <Estado u={u} /> },
                        { titulo: 'Acción', derecha: true, celda: (u) => <button type="button" aria-label={`Editar ${u.name}`} onClick={() => setAbierto(u)} className="-my-2 min-h-11 px-1 font-medium text-activo-texto underline underline-offset-2">Editar</button> },
                    ]}
                />
                <Lista>
                    {usuarios.map((u) => (
                        <li key={u.id}>
                            <button type="button" onClick={() => setAbierto(u)} className="flex min-h-[68px] w-full items-center justify-between gap-3 py-3 text-left">
                                <span className="min-w-0"><span className="block font-medium"><Nombre u={u} /></span><span className="block truncate text-sm text-suave">{u.email}</span></span>
                                <span className="flex-none text-right"><span className="mb-1 block text-sm">{ROLES[u.rol]}</span><Estado u={u} /></span>
                            </button>
                        </li>
                    ))}
                </Lista>
            </div>

            {abierto && <Formulario usuario={abierto === 'nuevo' ? null : abierto} cerrar={() => setAbierto(null)} />}
        </Marco>
    );
}

function Formulario({ usuario, cerrar }: { usuario: Usuario | null; cerrar: () => void }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: usuario?.name ?? '',
        email: usuario?.email ?? '',
        rol: usuario?.rol ?? 'cobrador',
        password: '',
    });
    const texto = (campo: 'name' | 'email' | 'password') => ({
        id: campo,
        value: data[campo],
        error: errors[campo],
        onChange: (e: { target: { value: string } }) => setData(campo, e.target.value),
    });

    return (
        <Ventana titulo={usuario ? 'Editar usuario' : 'Nuevo usuario'} onCerrar={cerrar}>
            <form
                noValidate
                className="grid gap-5 pt-1.5"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (usuario) put(`/usuarios/${usuario.id}`, { onSuccess: cerrar });
                    else post('/usuarios', { onSuccess: cerrar });
                }}
            >
                <Campo etiqueta="Nombre" icono="usuario" autoComplete="off" {...texto('name')} />
                <Campo etiqueta="Correo" icono="correo" type="email" autoComplete="off" ayuda="Con este correo ingresa." {...texto('email')} />
                <Selector
                    id="rol"
                    etiqueta="Rol"
                    icono="candado"
                    opciones={ROLES}
                    value={data.rol}
                    disabled={usuario?.propio}
                    error={errors.rol}
                    ayuda={usuario?.propio ? 'No puedes cambiar tu propio rol.' : data.rol === 'admin' ? 'Factura, define cupos, anula y configura.' : 'Consulta, registra abonos y envía recordatorios.'}
                    onChange={(e) => setData('rol', e.target.value as Rol)}
                />
                <Campo etiqueta={usuario ? 'Contraseña nueva' : 'Contraseña'} icono="candado" type="password" autoComplete="new-password" ayuda={usuario ? 'Déjala vacía para no cambiarla.' : 'Al menos 8 caracteres. Compártela con esa persona.'} {...texto('password')} />
                {usuario && !usuario.propio && <p className="text-sm text-suave">Los usuarios no se borran, para saber siempre quién facturó y quién cobró. Al desactivarlo ya no puede ingresar.</p>}
                <div className="mt-2 flex flex-wrap justify-end gap-2.5">
                    {usuario && !usuario.propio && (
                        <Boton estilo="secundario" icono="encender" disabled={processing} onClick={() => router.put(`/usuarios/${usuario.id}/estado`, { activo: !usuario.activo }, { onSuccess: cerrar })}>
                            {usuario.activo ? 'Desactivar' : 'Activar'}
                        </Boton>
                    )}
                    <Boton type="submit" icono="listo" disabled={processing}>Guardar</Boton>
                </div>
            </form>
        </Ventana>
    );
}
