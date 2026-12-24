<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UsuarioRequest extends FormRequest
{
    public function rules(): array
    {
        /** @var User|null $usuario */
        $usuario = $this->route('usuario');

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($usuario)],
            // Nadie cambia su propio rol: así siempre queda al menos un administrador (RN-25).
            'rol' => ['required', Rule::in($usuario?->is($this->user()) ? [$usuario->rol] : User::ROLES)],
            'password' => [$usuario ? 'nullable' : 'required', 'string', 'min:8', 'max:72'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Ya hay un usuario con este correo.',
            'rol.in' => $this->route('usuario')?->is($this->user()) ? 'No puedes cambiar tu propio rol.' : 'Elige un rol de la lista.',
            'password.min' => 'Usa al menos :min caracteres.',
        ];
    }
}
