import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usuariosApi } from '../api/usuarios.js';
import { niveisApi } from '../api/niveis.js';
import { unidadesApi } from '../api/unidades.js';
import { atendentesApi } from '../api/atendentes.js';
import { listFrom } from '../utils/normalize.js';
import { Alert, EmptyState, Loading, PageHeading } from '../components/Feedback.jsx';

export function Usuarios(){
  const [items,setItems]=useState([]);
  const [filter,setFilter]=useState('todos');
  const [term,setTerm]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  async function load(f=filter,v=term){setLoading(true);setError('');try{const data=await usuariosApi.listar(f,v.trim());setItems(listFrom(data,['usuarios','usuarioList','usuario','resultado']));}catch(err){setItems([]);setError(err.message);}finally{setLoading(false);}}
  async function remove(user){if(!window.confirm(`Excluir o usuário ${user.nome||user.email}?`))return;setError('');try{await usuariosApi.excluir(user.id);await load();}catch(err){setError(err.message);}}
   useEffect(()=>{load('todos','');},[]);
  function submit(e){e.preventDefault();if(filter!=='todos'&&!term.trim()){setError('Informe um termo para o filtro selecionado.');return;}load(filter,term);}
  return <><PageHeading eyebrow="GESTÃO DE ACESSO" title="Usuários cadastrados" description="Pesquise os usuários cadastrados no MedScan." action={<Link className="btn btn-primary" to="/administrador/usuarios/novo"><i className="pi pi-user-plus"/> Novo usuário</Link>}/><form className="card filter-panel" onSubmit={submit}><select aria-label="Filtro de usuários" value={filter} onChange={e=>setFilter(e.target.value)}><option value="todos">Todos os usuários</option><option value="nome">Nome</option><option value="email">E-mail</option><option value="id">Código</option></select><label className="search-field"><i className="pi pi-search"/><input aria-label="Termo de busca" disabled={filter==='todos'} placeholder={filter==='todos'?'Listando todos os usuários':'Digite sua pesquisa...'} value={term} onChange={e=>setTerm(e.target.value)}/></label><button className="btn btn-primary" disabled={loading}>Pesquisar</button></form>{error&&<Alert type="error">{error}</Alert>}
  <div className="card"><div className="card-heading"><h2>Resultado da consulta</h2><p>Consulte as informações dos usuários cadastrados.</p></div>{loading?<Loading/>:items.length?<div className="table-scroll"><table className="data-table"><thead><tr><th>ID</th><th>Usuário</th><th>E-mail</th><th>Nível de acesso</th><th>Ações</th></tr></thead><tbody>{items.map((u,i)=><tr key={u.id||i}><td>#{u.id||'—'}</td><td><strong>{u.nome||'Não informado'}</strong></td><td>{u.email||'Não informado'}</td><td>{u.nivelAcesso?.descricao||u.NivelAcesso?.descricao||'Não informado'}</td><td><button className="btn btn-outline" onClick={()=>remove(u)}>Excluir</button></td></tr>)}</tbody></table></div>:<EmptyState icon="pi-users" title="Nenhum usuário encontrado" description="Nenhum registro foi encontrado para essa pesquisa."/>}</div></>;
}
export function UsuarioNovo(){
  const navigate=useNavigate();
  const [levels,setLevels]=useState([]);
  const [units,setUnits]=useState([]);
  const [loadingLevels,setLoadingLevels]=useState(true);
  const [form,setForm]=useState({nome:'',email:'',senha:'',nivelAcessoId:'',unidadeSaudeId:''});
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{Promise.all([niveisApi.listar(),unidadesApi.listar()]).then(([levelsData,unitsData])=>{setLevels(listFrom(levelsData,['niveisAcesso','nivelAcesso','niveis','nivelAcessos']));setUnits(listFrom(unitsData,['unidadesSaude','unidadeSaude','unidades']));}).catch(err=>setError(`Não foi possível carregar os dados do cadastro: ${err.message}`)).finally(()=>setLoadingLevels(false));},[]);
  const selectedLevel=levels.find(x=>String(x.id)===String(form.nivelAcessoId));
  const isAttendant=String(selectedLevel?.descricao||selectedLevel?.nome||'').toLowerCase().includes('atendente');
  async function submit(e){e.preventDefault();setError('');if(!form.nivelAcessoId){setError('Escolha um nível de acesso válido.');return;}if(isAttendant&&!form.unidadeSaudeId){setError('Escolha a UBS vinculada ao atendente.');return;}setBusy(true);try{const dados={nome:form.nome.trim(),email:form.email.trim().toLowerCase(),senha:form.senha,nivelAcessoId:Number(form.nivelAcessoId)};if(isAttendant)await atendentesApi.cadastrar({...dados,unidadeSaudeId:Number(form.unidadeSaudeId)});else await usuariosApi.criarAdministrativo(dados);navigate('/administrador/usuarios',{replace:true});}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <><PageHeading eyebrow="GESTÃO DE ACESSO" title="Cadastrar usuário" description="Cadastre um usuário e defina seu nível de acesso."/><div className="card form-panel"><form onSubmit={submit}><div className="form-grid two"><label className="field"><span>Nome completo</span><input required minLength={3} value={form.nome} onChange={e=>setForm({...form,nome:e.target.value})}/></label><label className="field"><span>E-mail</span><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label className="field"><span>Senha inicial</span><input required type="password" minLength={8} autoComplete="new-password" value={form.senha} onChange={e=>setForm({...form,senha:e.target.value})}/></label><label className="field"><span>Nível de acesso</span><select required disabled={loadingLevels||!levels.length} value={form.nivelAcessoId} onChange={e=>setForm({...form,nivelAcessoId:e.target.value,unidadeSaudeId:''})}><option value="">{loadingLevels?'Carregando níveis...':'Selecione um nível'}</option>{levels.map((x,i)=><option value={x.id} key={x.id??i}>{x.descricao||x.nome||`Nível ${x.id}`}</option>)}</select></label>{isAttendant&&<label className="field"><span>UBS vinculada</span><select required value={form.unidadeSaudeId} onChange={e=>setForm({...form,unidadeSaudeId:e.target.value})}><option value="">Selecione uma UBS</option>{units.map((unit,i)=><option value={unit.cnes||unit.id} key={unit.cnes||unit.id||i}>{unit.nome||unit.nomeFantasia||`UBS ${unit.cnes||unit.id}`}</option>)}</select></label>}</div>{error&&<Alert type="error">{error}</Alert>}<Alert type="info">Somente perfis com permissão administrativa podem cadastrar usuários.</Alert><div className="form-actions"><Link to="/administrador/usuarios" className="btn btn-outline">Cancelar</Link><button className="btn btn-primary" disabled={busy||!levels.length}>{busy?'Salvando...':'Cadastrar usuário'}</button></div></form></div></>;
}




