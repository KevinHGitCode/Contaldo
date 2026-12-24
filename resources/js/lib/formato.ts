const miles = new Intl.NumberFormat('es-CO', { useGrouping: 'always', maximumFractionDigits: 0 });

export const numero = (n: number) => miles.format(n);
export const pesos = (n: number) => `$\u00a0${numero(n)}`;

/** '2026-12-23' → '23/12/2026', sin pasar por Date para no correr el día. */
export const fecha = (iso: string) => iso.split('-').reverse().join('/');

export const documento = (d: string) => {
    const [base, digito] = d.split('-');
    return numero(Number(base)) + (digito ? `-${digito}` : '');
};

export const dias = (n: number) => (n === 1 ? '1 día' : `${n} días`);
