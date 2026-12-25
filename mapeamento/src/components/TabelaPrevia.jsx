import { compararCampos } from '../core/levenshtein.js';

const detalhe = (linha) => [linha.tipo, linha.tamanho].filter((v) => v !== '').join(' · ');

export default function TabelaPrevia({ origem, destino, escolhas, aoTrocar }) {
    const usados = new Set(escolhas);
    const semOrigem = destino.filter((_, j) => !usados.has(j));

    return (
        <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
                <thead className='text-custom-muted'>
                    <tr>
                        <th className='p-2'>Campo de origem</th>
                        <th className='p-2'>Tipo</th>
                        <th className='p-2'>Campo de destino</th>
                        <th className='p-2'>Similaridade</th>
                    </tr>
                </thead>
                <tbody>
                    {origem.map((linha, i) => {
                        const escolhido = escolhas[i] === null ? null : destino[escolhas[i]];
                        return (
                            <tr key={linha.campo} className='border-t border-custom-line'>
                                <td className='p-2 font-mono'>{linha.campo}</td>
                                <td className='p-2'>{detalhe(linha)}</td>
                                <td className='p-2'>
                                    <select
                                        aria-label={`Destino de ${linha.campo}`}
                                        className='bg-custom-panel2 border border-custom-line rounded-md p-1 w-full'
                                        value={escolhas[i] ?? ''}
                                        onChange={(e) => aoTrocar(i, e.target.value === '' ? null : Number(e.target.value))}
                                    >
                                        <option value=''>— sem correspondência —</option>
                                        {destino.map((d, j) => (
                                            <option key={d.campo} value={j}>{d.campo}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className='p-2'>
                                    {escolhido
                                        ? `${Math.round(compararCampos(linha, escolhido).similaridade * 100)}%`
                                        : '—'}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            {semOrigem.length > 0 && (
                <p className='mt-4 text-custom-muted'>
                    Destinos sem origem (vão para o fim da planilha): {semOrigem.map((l) => l.campo).join(', ')}
                </p>
            )}
        </div>
    );
}
