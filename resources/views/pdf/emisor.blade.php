@use('App\Support\Formato')
<p class="empresa">{{ $emisor['nombre'] }}</p>
<p><strong>NIT {{ Formato::documento($emisor['nit']) }}</strong></p>
@if ($emisor['direccion'] || $emisor['ciudad'])
<p>{{ implode(', ', array_filter([$emisor['direccion'], $emisor['ciudad']])) }}</p>
@endif
@if ($emisor['telefono'])
<p>Tel. {{ $emisor['telefono'] }}</p>
@endif
