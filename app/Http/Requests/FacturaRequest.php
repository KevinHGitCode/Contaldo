<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FacturaRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'cliente_id' => ['required', 'integer', 'exists:clientes,id'],
            'fecha_vencimiento' => ['required', 'date_format:Y-m-d', 'after_or_equal:today', 'before_or_equal:+1 year'],
            'confirma_mora' => ['boolean'],
            'lineas' => ['required', 'array', 'list', 'max:50'],
            'lineas.*.producto_id' => ['required', 'integer', 'distinct', 'exists:productos,id'],
            'lineas.*.cantidad' => ['required', 'integer', 'min:1', 'max:99999'],
        ];
    }

    public function messages(): array
    {
        return [
            'cliente_id.required' => 'Elige un cliente.',
            'lineas.required' => 'Agrega al menos un producto.',
            'lineas.max' => 'Caben máximo 50 productos por factura.',
            'lineas.*.producto_id.distinct' => 'Hay un producto repetido. Suma las cantidades en una sola línea.',
            'lineas.*.cantidad.*' => 'La cantidad debe ser un número entero mayor que 0.',
            'fecha_vencimiento.after_or_equal' => 'El vencimiento no puede ser anterior a hoy.',
            'fecha_vencimiento.*' => 'Revisa la fecha de vencimiento.',
        ];
    }
}
