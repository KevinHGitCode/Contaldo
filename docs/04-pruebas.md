# Contaldo · Fase 4: Informe de pruebas

Hecho el 23 de diciembre de 2026, en Windows 11 con PHP 8.4 y MySQL 8.4 en Docker. Todo corrió sobre bases aparte, con datos inventados. Los requisitos (RNF) y reglas (RN) son los de [01-analisis.md](01-analisis.md).

## 1. Resultado

| Requisito | Resultado | Cómo se comprobó |
|---|---|---|
| Reglas del negocio | Cumple | 134 pruebas automáticas, 851 comprobaciones |
| **RNF-02** Exactitud | Cumple | Con 5.000 facturas, el total, lo vencido y la suma por edades coinciden al peso con un cálculo hecho por otro camino |
| **RNF-03** Integridad | Cumple | 4 procesos facturan o abonan en el mismo instante, 4 veces cada caso: siempre pasa uno solo |
| **RNF-04** Seguridad | Cumple, con 4 correcciones | Sección 3. Falta HTTPS, que llega al publicar |
| **RNF-05** Responsive | Cumple | 16 pantallas sin desborde a 375 px y 1280 px; el ingreso, también a 360 px |
| **RNF-07** Accesibilidad | Cumple en lo automático | Sección 4. Falta probarlo con un lector de pantalla |
| **RNF-08** Rendimiento | Cumple | Panel 0,43 s y cartera 0,40 s; el límite era 1 s |
| **RNF-10** Demo pública | **Pendiente** | El reinicio automático de los datos es de la fase 5 |

## 2. Volumen

Tiempo de respuesta completo, mediana de 5 visitas. De ese tiempo, unos 0,3 s son el arranque de PHP en este equipo, que no depende de los datos.

| Pantalla | 50 clientes, 500 facturas | 500 clientes, 5.000 facturas | Consultas |
|---|---|---|---|
| Panel | 430 ms | 564 ms | 2 |
| Cartera | 395 ms | 550 ms | 2 |
| Clientes | 430 ms | 496 ms | 1 |
| Ficha de un cliente | 443 ms | 473 ms | 7 |
| Facturas | 413 ms | 422 ms | 4 |
| Factura en PDF | 543 ms | 592 ms | – |
| Estado de cuenta en Excel | 659 ms | 592 ms | – |

- El número de consultas es el mismo en los dos tamaños.
- **Límite conocido:** la lista de clientes y el formulario de factura envían todos los clientes. Con 500 pesan 114 KB y 70 KB. Con miles habría que paginar.
- **Cuidado con las cargas masivas:** justo después de importar 5.000 facturas de golpe, calcular la cartera tardó 4,4 s, porque MySQL todavía no tenía estadísticas y no usaba el índice. Con `ANALYZE TABLE abonos, facturas, clientes` bajó a 0,04 s. En el uso normal MySQL las actualiza solo.

## 3. Seguridad

Ataques hechos contra la aplicación en modo producción.

| Prueba | Resultado |
|---|---|
| Abrir 15 páginas y documentos sin haber ingresado | Todas mandan al ingreso |
| Cobrador intenta 18 acciones de administrador | Las 18 responden 403 |
| Enviar un formulario sin token CSRF | Rechazado |
| Enviar otro total, precio, autor, consecutivo o fecha | Se ignoran: los pone el servidor |
| Cliente llamado `<script>…` | Se muestra como texto, en pantalla y en PDF |
| Inyección SQL en el buscador | Se trata como texto |
| Usar la cookie después de salir | No sirve |
| Archivos internos (`.env`, `.git`, registros) | 404 |
| Secretos dentro del repositorio | Ninguno |
| Vulnerabilidades conocidas (`composer audit`, `npm audit`) | 0 |

**Lo que falló y se corrigió**

1. **13 errores 500** con datos escritos a mano: filtros enviados como lista (`?busca[]=x`), números de 20 cifras en la dirección y texto con codificación dañada. Ahora se ignoran o responden 404 y 400. Los cubre `tests/Feature/EntradasRarasTest.php`.
2. **Probar muchos correos con una misma contraseña** no tenía freno; solo lo tenía cada correo. Ahora hay un máximo de 30 intentos por minuto por conexión.
3. **Faltaban cabeceras de seguridad.** Ahora otra página no puede meter a Contaldo en un marco, y solo corren los scripts propios.
4. **El 500 salía en inglés** y sin el estilo de la aplicación.

**Aceptado:** ingresar con un correo que no existe responde 10 ms más rápido que con uno que existe. Es demasiado poco para distinguirlo por internet.

**Fuera de alcance, por ser una demo:** las cuentas de ejemplo son públicas y entran sin contraseña con `DEMO=true`. Quien entra como administrador puede cambiar datos.

## 4. Accesibilidad y navegadores

- **axe (WCAG 2.2 AA)** en 16 pantallas: 0 problemas en computador, en claro y oscuro, y en celular, en oscuro. Se comprobó que la herramienta sí detecta errores puestos a propósito.
- **Edge, Firefox y WebKit** (el motor de Safari): sin errores ni desbordes.
- Se corrigió el mensaje de la ventana de imprimir cuando el navegador no puede mostrar un PDF: hablaba de «este celular» también en un computador.

## 5. Instalación desde cero

En una copia limpia, siguiendo solo el README: 143 s con todo incluido, y las 134 pruebas pasan. `composer.json` decía PHP 8.3, pero una dependencia exige 8.4: corregido.

## 6. Lo que no se pudo comprobar

- Un celular físico, Safari en un iPhone y un lector de pantalla.
- Una impresora real, y el archivo abierto en Excel.
- El mensaje llegando a un chat real de WhatsApp.
- Muchas personas a la vez: el servidor de prueba atiende de a una.

## 7. Al publicar

- `APP_ENV=production` y `APP_DEBUG=false`; HTTPS.
- Si hay un proxy delante, configurar `trustProxies`. Sin eso, todos los visitantes comparten el límite de 30 intentos.
- `expose_php=Off`, para no anunciar la versión de PHP.
- Reiniciar los datos cada cierto tiempo, para que un visitante no deje la demo inservible (RNF-10).
