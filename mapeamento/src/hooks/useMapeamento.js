import { useState } from 'react';
import transformar, { montarPares, trocarDestino } from '../core/transformar.js';
import modeloUrl from '../assets/Template_Mapeamento.xlsx?url';

function baixar(conteudo, nome) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([conteudo], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }));
    link.download = nome;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** Ponte entre a tela e o core. */
export default function useMapeamento() {
    const [campos, setCampos] = useState({
        jsonOrigem: '', jsonDestino: '', sistemaOrigem: '', sistemaDestino: '',
    });
    const [previa, setPrevia] = useState(null);
    const [erro, setErro] = useState('');

    function alterar(nome, valor) {
        setCampos((atual) => ({ ...atual, [nome]: valor }));
        // Mudou o JSON: a pré-visualização antiga não vale mais.
        if (nome.startsWith('json')) setPrevia(null);
    }

    function gerarPrevia() {
        try {
            setPrevia(transformar(campos.jsonOrigem, campos.jsonDestino));
            setErro('');
        } catch (falha) {
            setPrevia(null);
            setErro(falha.message);
        }
    }

    function trocar(indiceOrigem, indiceDestino) {
        setPrevia((atual) => ({ ...atual, escolhas: trocarDestino(atual.escolhas, indiceOrigem, indiceDestino) }));
    }

    async function exportar() {
        const sistemaOrigem = campos.sistemaOrigem.trim();
        const sistemaDestino = campos.sistemaDestino.trim();
        if (!sistemaOrigem || !sistemaDestino) {
            setErro('Informe o nome dos dois sistemas.');
            return;
        }
        try {
            // O ExcelJS é grande: só é carregado na hora de exportar.
            const { default: exportadorExcel, nomeDoArquivo } = await import('../core/exportadorExcel.js');
            const resposta = await fetch(modeloUrl);
            if (!resposta.ok) throw new Error('Modelo de planilha não encontrado.');
            const arquivo = await exportadorExcel(
                await resposta.arrayBuffer(), montarPares(previa), sistemaOrigem, sistemaDestino);
            baixar(arquivo, nomeDoArquivo(sistemaOrigem, sistemaDestino));
            setErro('');
        } catch (falha) {
            setErro(`Não foi possível gerar a planilha: ${falha.message}`);
        }
    }

    return { campos, alterar, previa, erro, gerarPrevia, trocar, exportar };
}
