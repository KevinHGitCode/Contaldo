<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>@yield('titulo')</title>
<style>
@page { margin: 40px 44px 64px; }
body { margin: 0; font-family: Helvetica, sans-serif; font-size: 10px; line-height: 1.35; color: #171717; }
table { width: 100%; border-collapse: collapse; }
td, th { padding: 0; vertical-align: top; text-align: left; font-weight: normal; }
p { margin: 0; }
.der { text-align: right; white-space: nowrap; }
.cen { text-align: center; }
.suave { color: #5f5f5f; }
.rojo { color: #a61b29; }
.empresa { font-size: 17px; font-weight: bold; }
.rotulo { font-size: 8px; color: #5f5f5f; text-transform: uppercase; }
.caja { border: 1px solid #171717; padding: 9px 12px; text-align: center; }
.caja .numero { font-size: 18px; font-weight: bold; }
.datos { margin-top: 16px; }
.datos td { border: 1px solid #b8b8b8; padding: 5px 8px; }
.filas { margin-top: 14px; }
.filas thead { display: table-header-group; }
.filas tr { page-break-inside: avoid; }
.filas th { background: #171717; color: #fff; padding: 6px 8px; font-size: 9px; font-weight: bold; }
.filas td { padding: 6px 8px; border-bottom: 1px solid #dcdcdc; }
.filas th.der { text-align: right; }
.filas th.cen { text-align: center; }
.junto { page-break-inside: avoid; }
.total td { font-size: 13px; font-weight: bold; }
.pie { position: fixed; bottom: -36px; left: 0; right: 90px; font-size: 8px; color: #5f5f5f; }
.anulada { position: fixed; top: 300px; left: 0; width: 100%; text-align: center; font-size: 96px; font-weight: bold; color: #a61b29; opacity: .16; transform: rotate(-24deg); }
</style>
</head>
<body>
<div class="pie">Documento sin validez fiscal. Datos de demostración, generado con Contaldo.</div>
@yield('contenido')
</body>
</html>
