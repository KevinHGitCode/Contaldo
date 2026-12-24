/** Mensaje como se ve en WhatsApp. Con `hora` aparece ya enviado y leído. */
export default function Burbuja({ children, hora, className = '' }: { children: string; hora?: string; className?: string }) {
    return (
        <div className="relative mr-2 text-[light-dark(#111b21,#e9edef)]">
            <p className={`flow-root rounded-tarjeta rounded-tr-none bg-[light-dark(#d9fdd3,#005c4b)] px-4 py-3 whitespace-pre-line wrap-anywhere tabular-nums ${className}`}>
                {children}
                {hora && (
                    <span className="float-right mt-2 ml-4 flex items-center gap-1 text-[13px] leading-none text-[light-dark(#54656f,#a9c8c0)]">
                        {hora}
                        <svg role="img" aria-label="Leído" width="18" height="11" viewBox="0 0 18 11" fill="none" stroke="#34a9e0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 6l3.5 3.5L12 1.5M8.2 8.4l1.2 1.1L17 1.5" />
                        </svg>
                    </span>
                )}
            </p>
            <svg aria-hidden width="9" height="13" viewBox="0 0 9 13" className="absolute top-0 -right-2 fill-[light-dark(#d9fdd3,#005c4b)]"><path d="M0 0h6.8c1.7 0 2.4 1.3 1.3 2.7L1 12.2V13H0z" /></svg>
        </div>
    );
}
