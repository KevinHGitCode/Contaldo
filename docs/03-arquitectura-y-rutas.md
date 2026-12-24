# Contaldo · Fase 2: Arquitectura, rutas e identidad

Las reglas (RN) y requisitos (RF) son los de [01-analisis.md](01-analisis.md). Las tablas están en [02-modelo-de-datos.md](02-modelo-de-datos.md).

## 1. Arquitectura

Una sola aplicación Laravel. Inertia entrega los datos a las pantallas de React, sin una API aparte.

```
Navegador → ruta → permiso → validación → controlador → modelo → MySQL
                                               ↓
                                        pantalla de React
```

| Parte | Dónde | Qué hace |
|---|---|---|
| Rutas y permisos | `routes/web.php` | Quién puede entrar a cada dirección |
| Validación | `app/Http/Requests` | Rechaza datos inválidos |
| Controladores | `app/Http/Controllers` | Reciben, piden y responden |
| Acciones | `app/Actions` | Operaciones con dinero, dentro de una transacción |
| Modelos | `app/Models` | Relaciones y cálculos |
| Pantallas | `resources/js/pages` | Muestran; no calculan saldos |

**Cálculos en un solo lugar (RNF-09):** `Factura::conSaldo()` calcula el saldo, y de ahí salen el estado y la mora. `Cliente::conCartera()` suma esos saldos y los reparte según `Factura::EDADES`.

**Permisos:** hay uno solo, `administrar`. Lo que no lo exige está abierto a los dos roles. Quien entra sin permiso ve la página "No tienes permisos suficientes" (403).

## 2. Rutas

| Ruta | Administrador | Cobrador | Módulo | Estado |
|---|:---:|:---:|---|---|
| `GET /ingreso`, `POST /ingreso`, `POST /ingreso/demo` | ✅ | ✅ | 1 | Hecho |
| `POST /salir` | ✅ | ✅ | 1 | Hecho |
| `GET /clientes`, `GET /clientes/{id}` | ✅ | ✅ | 2 | Hecho |
| `GET /clientes/crear`, `POST /clientes` | ✅ | ❌ | 2 | Hecho |
| `GET /clientes/{id}/editar`, `PUT /clientes/{id}` | ✅ | ❌ | 2 | Hecho |
| `PUT /clientes/{id}/estado` (activar o desactivar) | ✅ | ❌ | 2 | Hecho |
| `GET /productos`, `POST /productos` | ✅ | ❌ | 3 | Hecho |
| `PUT /productos/{id}`, `PUT /productos/{id}/estado`, `DELETE /productos/{id}` | ✅ | ❌ | 3 | Hecho |
| `GET /facturas`, `GET /facturas/{id}` | ✅ | ✅ | 4 | Hecho |
| `GET /facturas/crear`, `POST /facturas`, `POST /facturas/{id}/anular` | ✅ | ❌ | 4 | Hecho |
| `GET /facturas/{id}/abonos/crear`, `POST /facturas/{id}/abonos`, `GET /abonos/{id}` | ✅ | ✅ | 5 | Hecho |
| `POST /abonos/{id}/anular` | ✅ | ❌ | 5 | Hecho |
| `GET /cartera` (inicio del cobrador) | ✅ | ✅ | 6 | Hecho |
| `GET /panel` (inicio del administrador) | ✅ | ✅ | 7 | Hecho |
| `GET /empresa`, `PUT /empresa` | ✅ | ❌ | RF-17 | Hecho |
| `GET /usuarios`, `POST /usuarios` | ✅ | ❌ | RF-18 | Hecho |
| `PUT /usuarios/{id}`, `PUT /usuarios/{id}/estado` | ✅ | ❌ | RF-18 | Hecho |
| `GET /clientes/{id}/estado-de-cuenta`, y con `/pdf` o `/excel` | ✅ | ✅ | 9 | Hecho |
| `GET /facturas/{id}/pdf` | ✅ | ✅ | 9 | Hecho |
| `GET /` (presentación) | Pública | Pública | RF-16 | Hecho |

La única ruta `DELETE` es la de productos, y rechaza los que ya se facturaron (RN-19). `GET /inicio` lleva a cada rol a su pantalla inicial.

El recordatorio de WhatsApp (módulo 8) no tiene ruta propia: el mensaje llega con la ficha del cliente, y el enlace apunta siempre a `WHATSAPP_PRUEBA` (RN-21). Si esa variable está vacía, el mensaje se puede leer pero no abrir.

## 3. Identidad visual

- **Letra:** Geist, servida desde la propia aplicación.
- **Colores:** grises neutros, con azul para enlaces y confirmaciones. Rojo, solo para lo vencido; ámbar, para avisos.
- **Esquinas:** 12 px en tarjetas, 8 en campos y menú, 6 en etiquetas. Solo los botones de acción son píldoras. Líneas finas y sin sombras.
- **Modo claro y oscuro:** sigue la preferencia del dispositivo hasta que la persona elige con el botón; la elección se guarda en ese navegador.
- **Portátil:** menú a la izquierda, que se colapsa a iconos y recuerda su estado, y tablas. **Celular:** barra abajo, el menú como panel deslizante, y listas.
- Los bocetos de todas las pantallas están en el lienzo de diseño del proyecto.
