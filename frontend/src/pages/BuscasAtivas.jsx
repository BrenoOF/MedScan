import { useEffect, useState } from 'react';
import { buscasAtivasApi } from '../api/buscasAtivas.js';
import { listFrom } from '../utils/normalize.js';
import { Alert, EmptyState, Loading, PageHeading } from '../components/Feedback.jsx';

export default function BuscasAtivas(){
  const[items,setItems]=useState([]);
  const[descricao,setDescricao]=useState('');
  const[loading,setLoading]=useState(true);
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState('');
  async function load(){setLoading(true);setError('');try{const data=await buscasAtivasApi.listar();setItems(listFrom(data,['buscaAtivas','buscasAtivas']));}catch(err){setError(err.message);}finally{setLoading(false);}}
  useEffect(()=>{load();},[]);
  async function create(event){event.preventDefault();setError('');setBusy(true);try{await buscasAtivasApi.criar(descricao.trim());setDescricao('');await load();}catch(err){setError(err.message);}finally{setBusy(false);}}
  async function remove(id){if(!window.confirm('Excluir esta busca ativa?'))return;setError('');try{await buscasAtivasApi.excluir(id);await load();}catch(err){setError(err.message);}}
  return <><PageHeading eyebrow="ACOMPANHAMENTO" title="Busca ativa" description="Consulte e organize os acompanhamentos cadastrados." action={<button className="btn btn-outline" onClick={load} disabled={loading}><i className="pi pi-refresh"/> Atualizar</button>}/>{error&&<Alert type="error">{error}</Alert>}<div className="card form-panel"><form onSubmit={create}><div className="form-grid"><label className="field"><span>Descrição do acompanhamento</span><textarea required maxLength={255} rows={3} value={descricao} onChange={event=>setDescricao(event.target.value)}/></label></div><div className="form-actions"><button className="btn btn-primary" disabled={busy||!descricao.trim()}>{busy?'Salvando...':'Cadastrar busca ativa'}</button></div></form></div><div className="card"><div className="card-heading"><h2>Registros cadastrados</h2><p>A exclusão está disponível somente para registros avulsos.</p></div>{loading?<Loading/>:items.length?<div className="table-scroll"><table className="data-table"><thead><tr><th>ID</th><th>Descrição</th><th>Vínculo</th><th>Ações</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td>#{item.id}</td><td>{item.descricao||'Não informado'}</td><td>{item.agendamento?'Agendamento':'Avulso'}</td><td><button className="btn btn-outline" onClick={()=>remove(item.id)} disabled={Boolean(item.agendamento)}>Excluir</button></td></tr>)}</tbody></table></div>:<EmptyState icon="pi-search" title="Nenhuma busca ativa" description="Não há acompanhamentos cadastrados."/>}</div></>;
}
