<?php

namespace App\Support;

use NumberFormatter;

/** Cómo se escriben las cifras en los documentos y mensajes que arma el servidor. */
class Formato
{
    public static function pesos(int $valor): string
    {
        return '$ '.number_format($valor, 0, ',', '.');
    }

    /** 900555014-1 → 900.555.014-1 */
    public static function documento(string $documento): string
    {
        [$base, $digito] = [...explode('-', $documento), null];

        return number_format((int) $base, 0, ',', '.').($digito === null ? '' : "-{$digito}");
    }

    /** 1450000 → UN MILLÓN CUATROCIENTOS CINCUENTA MIL PESOS M/CTE */
    public static function enLetras(int $valor): string
    {
        $letras = new NumberFormatter('es', NumberFormatter::SPELLOUT);
        $letras->setTextAttribute(NumberFormatter::DEFAULT_RULESET, '%spellout-cardinal-masculine');
        $texto = str_replace("\u{00AD}", '', $letras->format($valor)); // trae guiones de corte invisibles

        $moneda = match (true) {
            $valor === 1 => 'peso',
            $valor > 0 && $valor % 1_000_000 === 0 => 'de pesos', // «un millón de pesos»
            default => 'pesos',
        };

        return mb_strtoupper("{$texto} {$moneda} m/cte");
    }
}
