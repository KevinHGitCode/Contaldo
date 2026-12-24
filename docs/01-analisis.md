# Contaldo · Fase 1: Análisis

> **Quién te debe, cuánto y desde cuándo.**
> Demo de portafolio para una distribuidora **ficticia** que vende a crédito. Todos los datos son inventados.

## 1. Objetivo, alcance y usuarios

### 1.1 Problema

La distribuidora vende a crédito y lleva la cartera en cuadernos o en hojas de cálculo. No sabe con certeza quién debe, cuánto ni hace cuánto venció, y por eso cobra tarde y sigue vendiendo a quien ya está atrasado.

### 1.2 Objetivo

Un sistema web para facturar a crédito, registrar abonos y ver la cartera por edades, con saldos siempre correctos y un cobro que se hace en dos toques desde el celular.

Se considera logrado si:

- El total por cobrar coincide al peso con la suma de los saldos de las facturas.
- Desde el panel se llega a las facturas vencidas de un cliente en máximo dos clics.
- El cobrador registra un abono desde el celular sin desplazamiento horizontal.

### 1.3 Alcance

Página de presentación (landing), inicio de sesión con dos roles, clientes con cupo, productos, facturas a crédito, abonos, cartera por edades, panel, recordatorio por WhatsApp y estado de cuenta en PDF y Excel.

### 1.4 Usuarios

| Usuario | Qué necesita | Dispositivo principal |
|---|---|---|
| **Administrador** (dueño o auxiliar de oficina) | Controlar cupos, facturar, anular errores y ver cómo va el recaudo | Portátil |
| **Cobrador** | Saber a quién cobrar hoy, registrar abonos, enviar recordatorios y entregar estados de cuenta | Celular |

### 1.5 Permisos por rol

| Acción | Administrador | Cobrador |
|---|:---:|:---:|
| Ver clientes, facturas, abonos y cartera | ✅ | ✅ |
| Ver el panel | ✅ | ✅ |
| Crear y editar clientes, incluido el cupo | ✅ | ❌ |
| Ver productos | ✅ | ❌ |
| Crear, editar, desactivar y borrar productos | ✅ | ❌ |
| Emitir facturas | ✅ | ❌ |
| Registrar abonos | ✅ | ✅ |
| Anular facturas y abonos | ✅ | ❌ |
| Enviar recordatorio por WhatsApp | ✅ | ✅ |
| Exportar estado de cuenta | ✅ | ✅ |
| Editar los datos de la empresa | ✅ | ❌ |
| Crear, editar y desactivar usuarios | ✅ | ❌ |

## 2. Glosario

| Término | Definición |
|---|---|
| **Saldo de una factura** | Total menos la suma de sus abonos vigentes (no anulados). Una factura anulada tiene saldo 0. |
| **Saldo del cliente** | Suma de los saldos de sus facturas. |
| **Cupo** | Máximo que el cliente puede deber. |
| **Cupo disponible** | Cupo menos saldo del cliente. |
| **Plazo** | Días entre la emisión y el vencimiento. |
| **Días de mora** | Hoy menos la fecha de vencimiento. Cero o negativo significa al día. |
| **Cartera** | Todas las facturas con saldo mayor que cero. |
| **Vencido** | Saldo de las facturas con 1 o más días de mora. |
| **Recaudo del mes** | Suma de los abonos vigentes con fecha de pago en el mes calendario actual. |

## 3. Reglas de negocio

### Dinero y fechas

- **RN-01** Los valores son pesos colombianos enteros, sin centavos. Se guardan y se calculan como enteros en el servidor; el navegador solo les da formato.
- **RN-02** "Hoy" es la fecha en la zona horaria `America/Bogota`.

### Saldos y abonos

- **RN-03** Saldo = total de la factura menos sus abonos vigentes.
- **RN-04** Un abono es mayor que cero y no puede superar el saldo. Se valida en el servidor, también con dos abonos simultáneos.
- **RN-05** Cada abono se aplica a **una sola** factura y tiene fecha, valor, medio de pago (efectivo, transferencia u otro) y quién lo registró.
- **RN-06** La fecha del abono no es futura ni anterior a la emisión de la factura.

### Facturas

- **RN-07** Una factura tiene un cliente, al menos una línea, fecha de emisión (siempre la de hoy), fecha de vencimiento (igual o posterior a la emisión) y un consecutivo que no se reutiliza.
- **RN-08** El vencimiento se propone como emisión más el plazo del cliente, y se puede cambiar antes de emitir.
- **RN-09** Cada línea guarda el código, el nombre, la unidad y el precio del producto al momento de emitir. Cambiar el producto no altera facturas anteriores.
- **RN-10** Una factura emitida no se edita. Si está mal, se anula y se hace otra.
- **RN-11** Estados de pago: **Pendiente** (sin abonos vigentes), **Parcial**, **Pagada** (saldo 0) y **Anulada**. El estado **Vencida** no se guarda: se calcula con la fecha de hoy sobre las pendientes y parciales.

### Edades de cartera

- **RN-12** La edad se cuenta desde el vencimiento, no desde la emisión:

| Rango | Días de mora |
|---|---|
| Al día | 0 o menos (incluye la que **vence hoy**) |
| 1 a 30 | 1 a 30 |
| 31 a 60 | 31 a 60 |
| Más de 60 | 61 o más |

### Cupo

- **RN-13** No se emite una factura cuyo total supere el cupo disponible. Un total **igual** al disponible sí se permite. Se valida también con dos facturas simultáneas.
- **RN-14** Un cliente con cupo 0 o sin disponible no puede recibir facturas.
- **RN-15** El cupo se puede bajar por debajo del saldo actual: el disponible se muestra en 0, con aviso de sobrecupo, hasta que el cliente abone.
- **RN-22** Si el cliente tiene saldo vencido, antes de emitir se avisa cuánto debe y hace cuántos días, y se pide confirmar. No bloquea.

### Anulaciones y registro

- **RN-16** Facturas y abonos no se borran: se anulan, con motivo obligatorio, usuario y fecha. Una anulación no se deshace.
- **RN-17** No se anula una factura con abonos vigentes; primero se anulan esos abonos.
- **RN-18** Anular un abono devuelve su valor al saldo, aunque eso deje al cliente en sobrecupo.
- **RN-19** Un cliente no se borra: se desactiva. Un producto se puede borrar solo si nunca se ha facturado; si ya está en una factura, incluso anulada, se desactiva. Un cliente inactivo no recibe facturas nuevas, pero sí abonos, y su deuda sigue en la cartera.

### Documentos y mensajes

- **RN-20** Factura, comprobante de abono y estado de cuenta llevan la leyenda **"sin validez fiscal"**.
- **RN-21** El enlace de WhatsApp apunta siempre a un número de prueba configurable, nunca al teléfono del cliente. El sistema prepara el mensaje; el envío lo hace la persona.
- **RN-23** Cada factura guarda los datos de la empresa y del cliente al momento de emitir. Cambiarlos no altera facturas anteriores, y el comprobante de abono usa los de su factura. El recordatorio y el estado de cuenta usan los actuales.

### Usuarios

- **RN-24** Un usuario no se borra: se desactiva. Al desactivarlo no puede ingresar y su sesión abierta se cierra. Cambiarle la contraseña también cierra sus sesiones.
- **RN-25** Nadie cambia su propio rol ni se desactiva a sí mismo, para que siempre quede un administrador.

## 4. Requisitos funcionales

| ID | Módulo | Requisito |
|---|---|---|
| **RF-01** | Acceso | Iniciar y cerrar sesión con correo y contraseña. |
| **RF-02** | Acceso | Restringir cada pantalla y acción según el rol, en el servidor. |
| **RF-03** | Clientes | Crear, editar, desactivar y buscar clientes (nombre, documento, teléfono, ciudad, cupo, plazo). |
| **RF-04** | Clientes | Ver la ficha del cliente con cupo, saldo, disponible, vencido y sus facturas y abonos. |
| **RF-05** | Productos | Crear, editar, desactivar y buscar productos (código, nombre, unidad de una lista fija, precio), y borrar los que nunca se facturaron. |
| **RF-06** | Facturas | Emitir una factura a crédito con varias líneas, total calculado en el servidor y control de cupo. |
| **RF-07** | Facturas | Listar y filtrar facturas por cliente y estado; ver el detalle con sus abonos. |
| **RF-08** | Facturas | Anular una factura con motivo. |
| **RF-09** | Abonos | Registrar un abono total o parcial y ver su comprobante. |
| **RF-10** | Abonos | Anular un abono con motivo. |
| **RF-11** | Cartera | Mostrar la cartera por edades, por cliente y en total, con acceso a las facturas de cada rango. |
| **RF-12** | Panel | Mostrar total por cobrar, vencido, recaudo del mes y los 5 mayores deudores. |
| **RF-13** | Cobro | Abrir WhatsApp con el recordatorio ya escrito para un cliente con saldo vencido. |
| **RF-14** | Estado de cuenta | Ver el estado de cuenta de un cliente y exportarlo a PDF y Excel. |
| **RF-15** | Demo | Restablecer los datos de ejemplo cada cierto tiempo, con fechas relativas a hoy. |
| **RF-16** | Landing | Presentar el producto en una página pública con acceso a la demo. |
| **RF-17** | Empresa | Editar nombre, NIT, dirección, ciudad y teléfono de la distribuidora, y mostrarlos en sus documentos. |
| **RF-18** | Usuarios | Crear, editar y desactivar usuarios, con su rol y contraseña. |

## 5. Requisitos no funcionales

| ID | Tema | Requisito | Cómo se comprobará |
|---|---|---|---|
| **RNF-01** | Tecnología | Laravel, React con Inertia, TypeScript y MySQL | Revisión del repositorio |
| **RNF-02** | Exactitud | Dinero en enteros, sin decimales flotantes (RN-01) | Pruebas automáticas |
| **RNF-03** | Integridad | Emitir, abonar y anular ocurre dentro de una transacción con bloqueo de filas | Pruebas y revisión de código |
| **RNF-04** | Seguridad | Contraseñas cifradas con hash, protección CSRF, límite de intentos de ingreso, validación en el servidor y HTTPS en producción | Pruebas y revisión en el servidor |
| **RNF-05** | Responsive | Usable desde 360 px de ancho y en portátil | Revisión en navegador |
| **RNF-06** | Interfaz | Español, valores como `$ 1.250.000`, fechas `dd/mm/aaaa`, modo claro y oscuro | Revisión visual |
| **RNF-07** | Accesibilidad | Teclado, etiquetas en formularios, contraste AA; las edades no se distinguen solo por color | Revisión manual |
| **RNF-08** | Rendimiento | Panel y cartera en menos de 1 s con 50 clientes y 500 facturas | Medición local |
| **RNF-09** | Mantenibilidad | Saldos, estados, edades y cupo calculados en un solo lugar del código | Revisión de código |
| **RNF-10** | Demo pública | Sin datos reales ni envíos automáticos; la cuenta de demostración no puede dejar el sistema inservible para otros visitantes | Prueba del restablecimiento |

## 6. Historias de usuario

### HU-01 · Ingresar según mi rol (RF-01, RF-02)
**Como** usuario **quiero** ingresar con mi cuenta **para** ver solo lo que me corresponde.

- Con credenciales válidas, el administrador entra al panel y el cobrador a la cartera; con inválidas veo un mensaje que no revela si el correo existe.
- Tras 5 intentos fallidos en un minuto, el ingreso se bloquea temporalmente.
- Si un cobrador abre la URL de una pantalla de administrador o envía la petición directamente, recibe **403** con la página "No tienes permisos suficientes", y no cambia nada.
- Sin sesión, cualquier pantalla me lleva al ingreso.

### HU-02 · Administrar clientes y cupos (RF-03)
**Como** administrador **quiero** registrar clientes con su cupo y plazo **para** controlar cuánto les fío.

- Nombre, documento, cupo y plazo son obligatorios; el documento no se repite.
- El cupo es un entero mayor o igual que 0.
- Puedo buscar por nombre o documento.
- Si bajo el cupo por debajo del saldo, se guarda y veo el aviso de sobrecupo (RN-15).

### HU-03 · Ver la ficha de un cliente (RF-04)
**Como** usuario **quiero** ver la situación de un cliente **para** decidir si le cobro o le vendo.

- Veo cupo, saldo, disponible y vencido.
- Veo sus facturas con vencimiento, días de mora, estado y saldo, y sus abonos, incluidos los anulados marcados como tales.

### HU-04 · Administrar productos (RF-05)
**Como** administrador **quiero** mantener el catálogo **para** facturar sin digitar precios cada vez.

- Código único; precio entero mayor que 0.
- Un producto desactivado no aparece al facturar, pero sí en las facturas antiguas.
- Puedo borrar un producto solo si no está en ninguna factura.

### HU-05 · Facturar a crédito (RF-06)
**Como** administrador **quiero** emitir una factura **para** registrar una venta a crédito.

- Elijo cliente y productos; las cantidades son enteros mayores que 0; el precio sale del catálogo.
- Veo el total y el cupo disponible antes de emitir.
- Con disponible de `$ 500.000`, una factura de `$ 500.000` se emite y una de `$ 500.001` se rechaza indicando el disponible.
- La factura emitida queda con consecutivo, estado Pendiente y la leyenda "sin validez fiscal".
- Si el cliente tiene saldo vencido, veo el aviso con el valor y los días de mora, y la factura se emite solo si confirmo (RN-22).

### HU-06 · Consultar facturas (RF-07)
**Como** usuario **quiero** filtrar las facturas **para** encontrar la que necesito.

- Filtro por cliente, por estado (incluido Vencida) y busco por consecutivo.
- El detalle muestra líneas, abonos, saldo y días de mora.

### HU-07 · Anular una factura (RF-08)
**Como** administrador **quiero** anular una factura errada **para** corregir sin perder el rastro.

- El motivo es obligatorio.
- La factura queda visible como Anulada, con quién y cuándo; no suma en cartera ni consume cupo.
- Si tiene abonos vigentes, se rechaza y se me indica que los anule primero.

### HU-08 · Registrar un abono (RF-09)
**Como** cobrador **quiero** registrar lo que me pagan **para** que el saldo quede al día.

- Con saldo de `$ 300.000`, un abono de `$ 100.000` deja la factura en Parcial con saldo `$ 200.000`.
- Un abono igual al saldo la deja Pagada.
- Un abono de `$ 300.001`, de 0 o negativo se rechaza.
- No puedo abonar a una factura anulada o pagada.
- Un doble toque en "Guardar" no registra el abono dos veces.

### HU-09 · Anular un abono (RF-10)
**Como** administrador **quiero** anular un abono mal registrado **para** que el saldo vuelva a ser correcto.

- El motivo es obligatorio; el abono queda visible como anulado.
- El saldo y el estado de la factura se recalculan, y el recaudo del mes lo deja de contar.

### HU-10 · Ver la cartera por edades (RF-11)
**Como** usuario **quiero** ver la cartera por antigüedad **para** saber a quién cobrar primero.

- Veo por cliente: al día, 1–30, 31–60, más de 60 y total.
- La suma de los rangos es igual al total, por cliente y en general.
- Una factura que vence hoy está en "Al día"; mañana, en "1 a 30".
- Desde un valor llego a las facturas que lo componen.

### HU-11 · Ver el panel (RF-12)
**Como** administrador **quiero** un resumen al entrar **para** saber cómo va el negocio.

- Veo total por cobrar, vencido, recaudo del mes y los 5 clientes con mayor saldo.
- Las cifras coinciden con las de la pantalla de cartera.
- Cada deudor enlaza a su ficha.

### HU-12 · Enviar un recordatorio (RF-13)
**Como** cobrador **quiero** abrir WhatsApp con el mensaje escrito **para** cobrar sin redactar cada vez.

- El mensaje incluye nombre del cliente, facturas vencidas con vencimiento, días de mora y saldo, y el total vencido.
- Puedo leerlo antes de abrir WhatsApp.
- Se abre hacia el número de prueba configurado (RN-21).
- Un cliente sin saldo vencido no muestra el botón.

### HU-13 · Entregar un estado de cuenta (RF-14)
**Como** usuario **quiero** exportar el estado de cuenta **para** enviárselo al cliente.

- Incluye facturas con saldo, sus abonos, días de mora, resumen por edades, total y fecha de corte.
- El corte es siempre la fecha de hoy.
- PDF y Excel muestran las mismas cifras; en Excel los valores son números, no texto.
- Ambos dicen "sin validez fiscal".

### HU-14 · Probar la demo (RF-15)
**Como** visitante del portafolio **quiero** entrar con un acceso de demostración **para** probar el sistema sin registrarme.

- La pantalla de ingreso ofrece entrar como administrador o como cobrador.
- Los datos se restablecen cada cierto tiempo y la interfaz avisa cada cuánto.
- Tras restablecer hay facturas en los cuatro rangos de edad, sin importar la fecha.

### HU-15 · Conocer el producto (RF-16)
**Como** visitante del portafolio **quiero** una página que explique Contaldo **para** entenderlo antes de probarlo.

- Explica qué resuelve y para qué rol sirve, y enlaza al ingreso.
- Avisa que la empresa y los datos son ficticios; no muestra testimonios ni cifras de uso inventadas.
- Se lee bien en celular y en portátil.

### HU-16 · Identificar a la empresa (RF-17)
**Como** administrador **quiero** escribir los datos de mi empresa **para** que cada documento diga quién lo emite.

- Factura, comprobante y recordatorio muestran los datos; nombre y NIT son obligatorios.
- Si los cambio, las facturas ya emitidas conservan los anteriores (RN-23).

### HU-17 · Administrar usuarios (RF-18)
**Como** administrador **quiero** crear y desactivar usuarios **para** decidir quién entra y qué puede hacer.

- Creo una cuenta con nombre, correo, rol y contraseña, y esa persona puede ingresar.
- Al desactivarla sale de inmediato y no vuelve a entrar, pero sus facturas y abonos conservan su nombre (RN-24).
- No puedo quitarme el rol ni desactivarme (RN-25).

## 7. Fuera del alcance

- Facturación electrónica DIAN y cualquier documento con validez fiscal.
- IVA, retenciones y descuentos: el precio del producto es el valor final.
- Ventas de contado.
- Inventario y existencias.
- Intereses de mora.
- Un abono repartido entre varias facturas, saldos a favor y notas crédito.
- Contabilidad, compras y proveedores.
- Pasarela de pagos.
- Envío automático de mensajes (API de WhatsApp, correo o SMS).
- Recuperación de contraseña por correo: la cambia un administrador.
- Rutas de cobro o clientes asignados por cobrador.
- Varias empresas o sucursales, y funcionamiento sin conexión.

## 8. Supuestos por confirmar

Se decidieron para poder avanzar; cambiar cualquiera es barato ahora y más caro después de la fase 2.

| # | Supuesto |
|---|---|
| S-1 | El cobrador ve **todos** los clientes, no una ruta asignada. |
| S-2 | El cobrador ve el panel completo. |
| S-3 | No hay IVA discriminado. |
| S-4 | Un abono va a una sola factura. |
| S-5 | Solo el administrador anula, también los abonos que registró el cobrador. |
| S-6 | El recordatorio solo se ofrece cuando hay saldo vencido. |
| S-7 | La demo se restablece cada 6 horas (configurable). |

## 9. Trazabilidad con el encargo

| Módulo pedido | Requisitos | Historias | Reglas |
|---|---|---|---|
| 1. Sesión y roles | RF-01, RF-02 | HU-01 | — |
| 2. Clientes, cupo y saldo | RF-03, RF-04 | HU-02, HU-03 | RN-13 a RN-15, RN-19 |
| 3. Productos | RF-05 | HU-04 | RN-09, RN-19 |
| 4. Facturas a crédito | RF-06 a RF-08 | HU-05 a HU-07 | RN-07 a RN-11, RN-16, RN-17, RN-22 |
| 5. Abonos | RF-09, RF-10 | HU-08, HU-09 | RN-03 a RN-06, RN-18 |
| 6. Cartera por edades | RF-11 | HU-10 | RN-02, RN-12 |
| 7. Panel | RF-12 | HU-11 | — |
| 8. WhatsApp | RF-13 | HU-12 | RN-21 |
| 9. Estado de cuenta | RF-14 | HU-13 | RN-20 |
| Fase 5. Demo | RF-15 | HU-14 | — |
| Landing (agregada en la fase 2) | RF-16 | HU-15 | — |
| Mi empresa (agregada en la fase 3) | RF-17 | HU-16 | RN-23 |
| Usuarios (agregado en la fase 3) | RF-18 | HU-17 | RN-24, RN-25 |
