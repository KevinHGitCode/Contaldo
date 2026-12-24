# Contaldo

**Quién te debe, cuánto y desde cuándo.** Facturación a crédito y cartera por edades para una distribuidora ficticia.

![Portada de Contaldo](docs/capturas/portada.webp)

Una distribuidora entrega mercancía hoy y cobra en 15 o 30 días. Contaldo reemplaza el cuaderno de fiados: emite la factura, registra los abonos y muestra a quién cobrarle primero.

> Demo de portafolio: la empresa, las personas y las cifras son inventadas, y ningún documento tiene validez fiscal.

## Qué hace

- **Facturas a crédito** con cupo por cliente. No deja pasarse del cupo y avisa si hay deuda vencida.
- **Abonos** parciales o totales, con comprobante. Nada se borra: se anula con motivo y queda el registro.
- **Cartera por edades:** al día, 1 a 30, 31 a 60 y más de 60 días de mora.
- **Estado de cuenta** en PDF y Excel, y factura lista para imprimir.
- **Recordatorio por WhatsApp** con las facturas vencidas. En la demo va siempre a un número de prueba.
- **Dos roles:** el administrador factura y controla; el cobrador cobra desde el celular.
- Modo claro y oscuro.

| Panel | Cartera por edades |
|---|---|
| ![Panel](docs/capturas/panel.webp) | ![Cartera](docs/capturas/cartera.webp) |
| **Factura** | **En la calle, desde el celular** |
| ![Factura](docs/capturas/factura.webp) | ![Ficha y cartera en celular](docs/capturas/celular.webp) |

## Cómo está hecho

Laravel 13 · React 19 con Inertia · TypeScript · Tailwind 4 · MySQL 8.4

- **El dinero se calcula en el servidor, en enteros.** El saldo se define en un solo lugar y de ahí salen el estado, la mora y la cartera.
- **Dos personas a la vez no pueden gastar el mismo cupo** ni abonar más de lo que se debe: cada operación bloquea la fila antes de leer el saldo.
- **La factura guarda los datos del día en que se emitió.** Si mañana cambia el precio o el nombre del cliente, se reimprime igual.
- **134 pruebas automáticas.** El [informe de pruebas](docs/04-pruebas.md) cuenta qué se midió, qué falló y qué falta por comprobar.

## Correrlo en tu equipo

Necesitas PHP 8.4, Composer, Node y Docker.

```
docker compose up -d --wait
composer setup
php artisan db:seed
php artisan serve --port=8002
```

Abre http://localhost:8002 y elige un rol. Con cuenta: `laura@contaldo.test` (administrador) o `andres@contaldo.test` (cobrador), contraseña `contaldo`.

- **Volver a los datos de ejemplo:** `php artisan migrate:fresh --seed`
- **Pruebas:** `php artisan test` (usan su propia base, `contaldo_test`)
- **WhatsApp:** escribe tu número en `WHATSAPP_PRUEBA`, en el archivo `.env`. Sin él, el recordatorio se puede leer, pero no enviar.

## Documentos

[Análisis](docs/01-analisis.md) · [Modelo de datos](docs/02-modelo-de-datos.md) · [Arquitectura y rutas](docs/03-arquitectura-y-rutas.md) · [Informe de pruebas](docs/04-pruebas.md)
