export default function CaixaDeTexto({ id, titulo, valor, aoMudar, placeholder }) {
    return (
        <div className='flex flex-col gap-3'>
            <label htmlFor={id}>{titulo}</label>
            <textarea
                id={id}
                className='bg-custom-panel2 border border-custom-line w-full h-65 rounded-md p-2 font-mono text-sm'
                value={valor}
                onChange={(evento) => aoMudar(evento.target.value)}
                placeholder={placeholder}
                spellCheck={false}
            />
        </div>
    );
}
