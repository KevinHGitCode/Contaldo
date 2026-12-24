# Contaldo

**Quién te debe, cuánto y desde cuándo.** Facturación a crédito y cartera por edades para una distribuidora ficticia. Demo de portafolio: los datos son inventados y ningún documento tiene validez fiscal.

Laravel 13 · React 19 con Inertia · TypeScript · MySQL 8.4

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

## Documentos

[Análisis](docs/01-analisis.md) · [Modelo de datos](docs/02-modelo-de-datos.md) · [Arquitectura y rutas](docs/03-arquitectura-y-rutas.md)
