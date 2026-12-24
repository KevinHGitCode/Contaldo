@use('App\Support\Formato')
@use('Illuminate\Support\Carbon')
@php($fecha = fn (string $iso) => Carbon::parse($iso)->format('d/m/Y'))
@extends('pdf.base')
@section('titulo', 'Estado de cuenta de '.$cliente['nombre'])
@section('contenido')
<table>
    <tr>
        <td>@include('pdf.emisor', ['emisor' => $empresa])</td>
        <td style="width: 190px">
            <div class="caja">
                <p><strong>ESTADO DE CUENTA</strong></p>
                <p>Corte: {{ $fecha($corte) }}</p>
                <p class="rojo">Sin validez fiscal</p>
            </div>
        </td>
    </tr>
</table>

<table class="datos">
    <tr>
        <td><p class="rotulo">Cliente</p><strong>{{ $cliente['nombre'] }}</strong></td>
        <td style="width: 25%"><p class="rotulo">NIT o C.C.</p>{{ Formato::documento($cliente['documento']) }}</td>
        <td style="width: 32%"><p class="rotulo">Ciudad y teléfono</p>{{ implode(' - ', array_filter([$cliente['ciudad'], $cliente['telefono']])) ?: 'Sin registrar' }}</td>
    </tr>
</table>

<table class="datos">
    <tr>
        @foreach ($edades as $e)
        <td style="width: 17%"><p class="rotulo">{{ $nombres[$e['edad']] }}</p>{{ Formato::pesos($e['valor']) }}</td>
        @endforeach
        <td><p class="rotulo">Total que debe</p><strong style="font-size: 14px">{{ Formato::pesos($total) }}</strong>@if ($vencido)<p class="rojo">Vencido: {{ Formato::pesos($vencido) }}</p>@endif</td>
    </tr>
</table>

@if ($facturas)
<table class="filas">
    <thead>
        <tr><th>Factura</th><th>Emitida</th><th>Vence</th><th class="der">Días de mora</th><th class="der">Total</th><th class="der">Abonado</th><th class="der">Saldo</th></tr>
    </thead>
    <tbody>
        @foreach ($facturas as $f)
        <tr>
            <td><strong>{{ $f['numero'] }}</strong></td>
            <td>{{ $fecha($f['emitida']) }}</td>
            <td>{{ $fecha($f['vence']) }}</td>
            <td class="der {{ $f['mora'] ? 'rojo' : '' }}">{{ $f['mora'] ?: 'Al día' }}</td>
            <td class="der">{{ Formato::pesos($f['total']) }}</td>
            <td class="der">{{ Formato::pesos($f['total'] - $f['saldo']) }}</td>
            <td class="der"><strong>{{ Formato::pesos($f['saldo']) }}</strong></td>
        </tr>
        @foreach ($f['abonos'] as $a)
        <tr>
            <td colspan="5" class="suave" style="padding-left: 20px">Abono {{ $a['numero'] }}, {{ $fecha($a['fecha']) }}, {{ $a['medio'] }}</td>
            <td class="der suave">{{ Formato::pesos($a['valor']) }}</td>
            <td></td>
        </tr>
        @endforeach
        @endforeach
        <tr class="total"><td colspan="6">Total que debe</td><td class="der">{{ Formato::pesos($total) }}</td></tr>
    </tbody>
</table>
@else
<p style="margin-top: 20px">No tiene facturas con saldo a esta fecha.</p>
@endif
@endsection
