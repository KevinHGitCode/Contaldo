<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ClienteRequest extends FormRequest
{
    /** 32.555.418 y 32555418 son el mismo documento: se guarda sin puntos. */
    protected function prepareForValidation(): void
    {
        if (is_string($this->documento)) {
            $this->merge(['documento' => preg_replace('/[.\s]/', '', $this->documento)]);
        }
    }

    public function rules(): array
    {
        return [
            'nombre' => ['required', 'string', 'max:120'],
            'documento' => ['required', 'string', 'regex:/^\d{5,12}(-\d)?$/', Rule::unique('clientes')->ignore($this->route('cliente'))],
            'telefono' => ['nullable', 'string', 'max:20'],
            'ciudad' => ['nullable', 'string', 'max:60'],
            'cupo' => ['required', 'integer', 'min:0', 'max:9999999999'],
            'plazo_dias' => ['required', 'integer', 'min:0', 'max:365'],
        ];
    }

    public function messages(): array
    {
        return [
            'documento.regex' => 'Escribe solo números. Si es NIT, con su dígito al final: 900555014-1.',
            'documento.unique' => 'Ya hay un cliente con este documento.',
        ];
    }
}
