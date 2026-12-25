import { useState } from 'react';
import gerarQuery from '../core/geradorQuery.js';

export default function useGeradorQuery() {
    const [select, setSelect] = useState('');
    const [resultado, setResultado] = useState('');
    const [erro, setErro] = useState('');

    function gerar() {
        try {
            setResultado(gerarQuery(select));
            setErro('');
        } catch (falha) {
            setResultado('');
            setErro(falha.message);
        }
    }

    return { select, setSelect, resultado, erro, gerar };
}
