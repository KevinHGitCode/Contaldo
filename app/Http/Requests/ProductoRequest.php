<?php

namespace App\Http\Requests;

use App\Models\Producto;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductoRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->codigo)) {
            $this->merge(['codigo' => Str::upper($this->codigo)]);
        }
    }

    public function rules(): array
    {
        return [
            'codigo' => ['required', 'string', 'max:20', 'regex:/^[A-Z0-9-]+$/', Rule::unique('productos')->ignore($this->route('producto'))],
            'nombre' => ['required', 'string', 'max:120'],
            'unidad' => ['required', Rule::in(Producto::UNIDADES)],
            'precio' => ['required', 'integer', 'min:1', 'max:999999999'],
        ];
    }

    public function messages(): array
    {
        return [
            'codigo.regex' => 'Usa solo letras, números y guiones.',
            'codigo.unique' => 'Ya hay un producto con este código.',
            'unidad.in' => 'Elige una unidad de la lista.',
        ];
    }
}
