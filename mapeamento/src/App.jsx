import CaixaDeTexto from './components/CaixaDeTexto.jsx';
import Panel from './components/Panel.jsx';
import TabelaPrevia from './components/TabelaPrevia.jsx';
import useMapeamento from './hooks/useMapeamento.js';
import useGeradorQuery from './hooks/useGeradorQuery.js';

const EXEMPLO_ORIGEM = `{
  "nome": "Maria",
  "cliente": { "id": 123, "endereco": { "rua": "X" } },
  "itens": [ { "produto": { "sku": "ABC123" } } ]
}`;

const EXEMPLO_DESTINO = `{
  "nome_cliente": "Maria",
  "client": { "id": 123, "address": { "street": "X" } }
}`;

const BOTAO = 'px-4 py-2 bg-green-900 rounded-md cursor-pointer';
const ENTRADA = 'border border-custom-line bg-custom-panel2 rounded-md p-2';

function App() {
    const { campos, alterar, previa, erro, gerarPrevia, trocar, exportar } = useMapeamento();
    const query = useGeradorQuery();

    return (
        <div className='min-h-screen bg-custom-bg text-custom-text p-6 flex flex-col gap-6'>
            <header className='text-center'>
                <h1 className='text-3xl font-bold'>Mapeamento CLI</h1>
                <p>Ferramenta para auxiliar mapeamentos da CLI</p>
            </header>

            <main className='w-full max-w-6xl mx-auto flex flex-col gap-6'>
                <div className='grid gap-6 md:grid-cols-2'>
                    <Panel>
                        <CaixaDeTexto id='json-origem' titulo='1. JSON de origem' placeholder={EXEMPLO_ORIGEM}
                            valor={campos.jsonOrigem} aoMudar={(v) => alterar('jsonOrigem', v)} />
                    </Panel>
                    <Panel>
                        <CaixaDeTexto id='json-destino' titulo='2. JSON de destino' placeholder={EXEMPLO_DESTINO}
                            valor={campos.jsonDestino} aoMudar={(v) => alterar('jsonDestino', v)} />
                    </Panel>
                </div>

                <Panel className='flex flex-wrap items-end gap-6'>
                    <label className='flex flex-col gap-2'>
                        Nome do sistema de origem
                        <input className={ENTRADA} placeholder='ex: SAP'
                            value={campos.sistemaOrigem} onChange={(e) => alterar('sistemaOrigem', e.target.value)} />
                    </label>
                    <label className='flex flex-col gap-2'>
                        Nome do sistema de destino
                        <input className={ENTRADA} placeholder='ex: Salesforce'
                            value={campos.sistemaDestino} onChange={(e) => alterar('sistemaDestino', e.target.value)} />
                    </label>
                    <button type='button' className={`${BOTAO} ml-auto`} onClick={gerarPrevia}>Pré-visualizar</button>
                </Panel>

                {erro && <p role='alert' className='text-red-400'>{erro}</p>}

                {previa && (
                    <Panel className='flex flex-col gap-4'>
                        <h2>3. Pré-visualização — confira cada relação antes de gerar</h2>
                        <TabelaPrevia {...previa} aoTrocar={trocar} />
                        <button type='button' className={`${BOTAO} self-end`} onClick={exportar}>Gerar xlsx</button>
                    </Panel>
                )}

                <Panel className='flex flex-col gap-3'>
                    <CaixaDeTexto id='select' titulo='Query para obter os detalhes dos campos'
                        placeholder='SELECT * FROM schema.tabela' valor={query.select} aoMudar={query.setSelect} />
                    <p className='text-custom-muted text-sm'>
                        Rode a query gerada no banco (MySQL/MariaDB), exporte o resultado em JSON e cole em uma das caixas acima.
                    </p>
                    <button type='button' className={`${BOTAO} self-start`} onClick={query.gerar}>Gerar query</button>
                    {query.erro && <p role='alert' className='text-red-400'>{query.erro}</p>}
                    {query.resultado && (
                        <pre className='bg-custom-panel2 rounded-md p-3 overflow-x-auto text-sm'>{query.resultado}</pre>
                    )}
                </Panel>
            </main>
        </div>
    );
}

export default App;
