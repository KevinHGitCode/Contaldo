# Contaldo · Fase 2: Modelo de datos

Base de datos MySQL 8. Las reglas (RN) son las de [01-analisis.md](01-analisis.md). La arquitectura y las rutas están en [03-arquitectura-y-rutas.md](03-arquitectura-y-rutas.md).

## 1. Diagrama entidad-relación

```mermaid
erDiagram
    users    ||--o{ facturas : emite
    users    ||--o{ abonos : registra
    clientes ||--o{ facturas : recibe
    facturas ||--|{ factura_lineas : contiene
    productos ||--o{ factura_lineas : aparece_en
    facturas ||--o{ abonos : se_paga_con

    users {
        bigint id PK
        string name
        string email UK
        string password
        enum rol "admin, cobrador"
        boolean activo
    }
    empresas {
        bigint id PK "una sola fila"
        string nombre
        string nit
        string direccion
        string ciudad
        string telefono
    }
    clientes {
        bigint id PK
        string documento UK
        string nombre
        string telefono
        string ciudad
        bigint cupo "pesos"
        smallint plazo_dias
        boolean activo
    }
    productos {
        bigint id PK
        string codigo UK
        string nombre
        string unidad
        bigint precio "pesos"
        boolean activo
    }
    facturas {
        bigint id PK "es el consecutivo"
        bigint cliente_id FK
        bigint user_id FK "quien emite"
        date fecha_emision
        date fecha_vencimiento
        bigint total "pesos"
        json emisor "empresa al emitir"
        json receptor "cliente al emitir"
        datetime anulada_en "vacio si vigente"
        bigint anulada_por FK
        string motivo_anulacion
    }
    factura_lineas {
        bigint id PK
        bigint factura_id FK
        bigint producto_id FK
        string codigo "al emitir"
        string descripcion "nombre al emitir"
        string unidad "al emitir"
        bigint precio_unitario "precio al emitir"
        int cantidad
    }
    abonos {
        bigint id PK
        bigint factura_id FK
        bigint user_id FK "quien registra"
        date fecha
        bigint valor "pesos"
        enum medio "efectivo, transferencia, otro"
        uuid clave UK "evita registro doble"
        datetime anulado_en "vacio si vigente"
        bigint anulado_por FK
        string motivo_anulacion
    }
```

Las columnas `anulada_por` y `anulado_por` también apuntan a `users`. Todas las tablas llevan además `created_at` y `updated_at`.

## 2. Decisiones

| Decisión | Por qué |
|---|---|
| El saldo y el estado **no se guardan**, se calculan | Un saldo guardado puede quedar distinto de sus abonos. Con el tamaño de la demo, sumar es rápido |
| El total de la factura **sí se guarda** | La factura no se edita (RN-10), así que no puede desajustarse |
| Dinero en `BIGINT` sin signo | Pesos enteros, sin decimales flotantes (RN-01) |
| El consecutivo es el `id`, mostrado como `FC-000123` | No se reutiliza (RN-07). Puede dejar huecos si una inserción falla, lo cual es aceptable sin validez fiscal |
| Las líneas copian nombre y precio | Cambiar un producto no altera facturas antiguas (RN-09) |
| La factura copia los datos de la empresa | Cambiar el nombre o el NIT no altera facturas antiguas (RN-23). Va en JSON porque solo se muestra, nunca se consulta |
| Llaves foráneas con borrado restringido | Nada con historia se puede borrar (RN-16, RN-19); un producto sin facturas sí |
| Nombres en español, salvo las columnas propias de Laravel | El código usa las mismas palabras que el negocio |

## 3. Cálculos

Se escriben **una sola vez** en el servidor (RNF-09):

- `saldo` = 0 si la factura está anulada; si no, `total` menos la suma de `valor` de sus abonos vigentes.
- `días de mora` = hoy menos `fecha_vencimiento`, con "hoy" calculado por la aplicación en `America/Bogota`, no con la fecha del servidor de base de datos.
- `saldo del cliente` = suma de los saldos de sus facturas.
- `cupo disponible` = `cupo` menos saldo del cliente, y se muestra 0 si es negativo.

## 4. Qué protege cada regla

| Regla | En la base de datos | En la aplicación |
|---|---|---|
| Abono mayor que 0 | `CHECK (valor > 0)` | Validación |
| Abono no mayor que el saldo (RN-04) | — | Transacción que bloquea la factura |
| Fecha del abono (RN-06) | — | Validación |
| Vencimiento no anterior a la emisión | `CHECK` | Validación |
| Precio, cantidad y total mayores que 0 | `CHECK` | Validación |
| Cupo (RN-13, RN-14) | — | Transacción que bloquea el cliente |
| Anulación completa: fecha, usuario y motivo (RN-16) | `CHECK`: los tres vacíos o los tres llenos | Validación |
| No anular factura con abonos vigentes (RN-17) | — | Transacción que bloquea la factura |
| Sin abonos a facturas anuladas | — | Transacción que bloquea la factura |

## 5. Índices

Además de las llaves primarias, únicas y foráneas: `facturas(fecha_vencimiento)` para la cartera por edades y `abonos(fecha)` para el recaudo del mes.
