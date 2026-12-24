@use('App\Support\Formato')
@extends('pdf.base')
@section('titulo', $f->numero)
@section('contenido')
@if ($f->anulada_en)
<div class="anulada">ANULADA</div>
@endif
<table>
    <tr>
        <td>@include('pdf.emisor', ['emisor' => $f->emisor])</td>
        <td style="width: 190px">
            <div class="caja">
                <p><strong>FACTURA DE VENTA</strong></p>
                <p class="numero">{{ $f->numero }}</p>
                <p class="rojo">Sin validez fiscal</p>
            </div>
        </td>
    </tr>
</table>

<table class="datos">
    <tr>
        <td colspan="2"><p class="rotulo">Señor(es)</p><strong>{{ $f->cliente->nombre }}</strong></td>
        <td style="width: 25%"><p class="rotulo">Fecha de emisión</p>{{ $f->fecha_emision->format('d/m/Y') }}</td>
        <td style="width: 25%"><p class="rotulo">Fecha de vencimiento</p><strong>{{ $f->fecha_vencimiento->format('d/m/Y') }}</strong></td>
    </tr>
    <tr>
        <td style="width: 25%"><p class="rotulo">NIT o C.C.</p>{{ Formato::documento($f->cliente->documento) }}</td>
        <td style="width: 25%"><p class="rotulo">Ciudad y teléfono</p>{{ implode(' - ', array_filter([$f->cliente->ciudad, $f->cliente->telefono])) ?: 'Sin registrar' }}</td>
        <td><p class="rotulo">Forma de pago</p>{{ $plazo ? "Crédito a {$plazo} ".($plazo === 1 ? 'día' : 'días') : 'Crédito, vence el mismo día' }}</td>
        <td><p class="rotulo">Emitida por</p>{{ $f->user->name }}</td>
    </tr>
</table>

<table class="filas">
    <thead>
        <tr><th style="width: 62px">Código</th><th>Descripción</th><th style="width: 60px">Unidad</th><th class="der" style="width: 50px">Cant.</th><th class="der" style="width: 82px">Vr. unitario</th><th class="der" style="width: 92px">Vr. total</th></tr>
    </thead>
    <tbody>
        @foreach ($f->lineas as $l)
        <tr>
            <td>{{ $l->producto->codigo }}</td>
            <td>{{ $l->descripcion }}</td>
            <td>{{ $l->producto->unidad }}</td>
            <td class="der">{{ number_format($l->cantidad, 0, ',', '.') }}</td>
            <td class="der">{{ Formato::pesos($l->precio_unitario) }}</td>
            <td class="der">{{ Formato::pesos($l->precio_unitario * $l->cantidad) }}</td>
        </tr>
        @endforeach
    </tbody>
</table>

<div class="junto">
    <table class="datos">
        <tr>
            <td>
                <p class="rotulo">Valor en letras</p>
                <p><strong>{{ Formato::enLetras($f->total) }}</strong></p>
                <p class="rotulo" style="margin-top: 9px">Observaciones</p>
                <p>Precios finales, sin IVA discriminado.</p>
                @if ($f->anulada_en)
                <p class="rojo">Anulada el {{ $f->anulada_en->format('d/m/Y') }}. Motivo: {{ $f->motivo_anulacion }}</p>
                @endif
            </td>
            <td style="width: 210px">
                <table class="sumas">
                    <tr class="total"><td style="border: 0; padding: 2px 0">TOTAL</td><td class="der" style="border: 0; padding: 2px 0">{{ Formato::pesos($f->total) }}</td></tr>
                    @if ($abonado = $f->total - $f->saldo and ! $f->anulada_en)
                    <tr><td style="border: 0; padding: 2px 0">Abonos al {{ today()->format('d/m/Y') }}</td><td class="der" style="border: 0; padding: 2px 0">- {{ Formato::pesos($abonado) }}</td></tr>
                    <tr><td style="border: 0; padding: 2px 0"><strong>Saldo</strong></td><td class="der" style="border: 0; padding: 2px 0"><strong>{{ Formato::pesos($f->saldo) }}</strong></td></tr>
                    @endif
                </table>
            </td>
        </tr>
    </table>

    <table style="margin-top: 62px">
        <tr>
            <td style="width: 44%; border-top: 1px solid #171717; padding-top: 5px">
                <p><strong>Entrega</strong></p>
                <p class="suave">{{ $f->emisor['nombre'] }}</p>
            </td>
            <td style="width: 12%"></td>
            <td style="width: 44%; border-top: 1px solid #171717; padding-top: 5px">
                <p><strong>Recibí la mercancía a satisfacción</strong></p>
                <p class="suave" style="margin-top: 9px">Nombre: ____________________________________</p>
                <p class="suave" style="margin-top: 9px">C.C. o NIT: __________________ Fecha: ___________</p>
            </td>
        </tr>
    </table>
</div>
@endsection
