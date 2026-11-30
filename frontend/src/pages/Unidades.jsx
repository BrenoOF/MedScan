import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { unidadesApi } from '../api/unidades.js';
import { pacientesApi } from '../api/pacientes.js';
import { distanceKm, geocodeAddress } from '../api/googleMaps.js';
import { consolidarUbsLins } from '../data/cnesLins.js';
import { listFrom, ubsCity, ubsId, ubsName } from '../utils/normalize.js';
import { Alert, EmptyState, Loading, PageHeading } from '../components/Feedback.jsx';

export default function Unidades({ administrador = false }) {
  const [items,setItems] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [filter,setFilter] = useState('');
  const [services,setServices] = useState({});
  const [selected,setSelected] = useState('');
  const [servicesLoading,setServicesLoading] = useState(false);
  const [servicesError,setServicesError] = useState('');
  const [cep,setCep] = useState('');
  const [distances,setDistances] = useState({});
  const [distanceError,setDistanceError] = useState('');
  const [locating,setLocating] = useState(false);
  const [showAll,setShowAll] = useState(false);
  const navigate=useNavigate();
  async function load(){
    setLoading(true);setError('');
    if(!administrador){
      const cnesUnits=consolidarUbsLins();
      setItems(cnesUnits);
      try {
        const profile=await pacientesApi.perfil();
        const profileCep=profile?.paciente?.endereco?.cep;
        if(!profileCep) throw new Error('Seu perfil não possui um CEP cadastrado.');
        await findNearest(profileCep,cnesUnits);
      } catch(err) {
        setDistanceError(err.message || 'Não foi possível calcular as UBS próximas.');
      } finally {setLoading(false);}
      return;
    }
    try {
      const data=await unidadesApi.listar();
      setItems(listFrom(data,['unidadeSaude','unidadesSaude','unidades','resultado']));
    } catch(err) {
      setError(err.message);
    } finally {setLoading(false);}
  }
  useEffect(()=>{load();},[]);
  const filtered=useMemo(()=>items
    .filter(item=>`${ubsName(item)} ${ubsId(item)} ${ubsCity(item)}`.toLowerCase().includes(filter.toLowerCase()))
    .sort((a,b)=>(distances[ubsId(a)] ?? Infinity)-(distances[ubsId(b)] ?? Infinity)),[items,filter,distances]);
  const visibleItems=administrador||filter||showAll?filtered:filtered.slice(0,5);
  async function findNearest(cepValue, units=items){
    const normalizedCep=String(cepValue || '').replace(/\D/g,'');
    if(!/^\d{8}$/.test(normalizedCep)){setDistanceError('Informe um CEP com 8 dígitos.');return;}
    setLocating(true);setDistanceError('');setDistances({});
    try{
      const origin=await geocodeAddress(`CEP ${normalizedCep}, Brasil`);
      const results=units.map((item)=>{
        if(item.latitude == null || item.longitude == null)return null;
        return [ubsId(item),distanceKm(origin,{latitude:Number(item.latitude),longitude:Number(item.longitude)})];
      });
      const located=Object.fromEntries(results.filter(Boolean));
      if(!Object.keys(located).length)throw new Error('As UBS cadastradas não possuem endereços que possam ser localizados.');
      setDistances(located);
    }catch(err){setDistanceError(err.message || 'Não foi possível localizar as UBS próximas.');}
    finally{setLocating(false);}
  }
  async function showServices(cnes){
    if(selected===cnes){setSelected('');return;}
    setSelected(cnes);setServicesError('');
    if(services[cnes])return;
    setServicesLoading(true);
    try{const data=await unidadesApi.servicos(cnes);setServices(prev=>({...prev,[cnes]:listFrom(data,['tipoServico','tipoServicos','servicos'])}));}catch(err){setServicesError(err.message);}finally{setServicesLoading(false);}
  }
  return <><PageHeading eyebrow={administrador?'ADMINISTRAÇÃO':'REDE DE ATENDIMENTO'} title={administrador?'Unidades e serviços':'Encontre sua unidade de saúde'} description={administrador?'Consulte as unidades de saúde cadastradas.':'Pesquise pelo nome, município ou CNES e veja os serviços disponíveis.'} action={!administrador && <Link className="btn btn-primary" to="/app/agendar"><i className="pi pi-calendar-plus"/> Solicitar atendimento</Link>}/>
    {!administrador && <Alert type="info">{locating ? 'Calculando as UBS mais próximas...' : 'Exibindo as 5 UBS mais próximas com base no CEP do seu perfil.'}</Alert>}
    {distanceError && <Alert type="error">{distanceError}</Alert>}
    {!!Object.keys(distances).length && <Alert type="success">Unidades ordenadas pela distância aproximada em linha reta a partir do CEP informado.</Alert>}
    <div className="card filter-panel"><label className="search-field"><i className="pi pi-search"/><input aria-label="Pesquisar unidades" placeholder="Pesquisar unidade, município ou código CNES..." value={filter} onChange={e=>setFilter(e.target.value)}/></label><button className="btn btn-outline" onClick={load} disabled={loading}><i className="pi pi-refresh"/> Atualizar</button></div>
    {administrador && <Alert type="info">Nesta página, você pode consultar as unidades e seus serviços. O cadastro e a edição de unidades ainda não estão disponíveis.</Alert>}
    {error && <Alert type="error">{error}</Alert>}
    {!administrador && <div className="section-heading compact"><h2>{filter?'Resultados da pesquisa':showAll?'Todas as UBS de Lins':'5 UBS mais próximas'}</h2><p>{filter?'Unidades que correspondem à sua pesquisa.':showAll?'Lista completa das unidades básicas cadastradas no CNES.':'Ordenadas pela distância aproximada do seu endereço.'}</p></div>}
    {loading ? <Loading label="Buscando unidades próximas..."/> : visibleItems.length ? <div className="units-grid">{visibleItems.map((item,index)=>{
      const cnes=ubsId(item);return <article className="card unit-card" key={cnes || index}><div className="unit-icon"><i className="pi pi-building" /></div><div className="unit-body"><span className="meta-label">UNIDADE DE SAÚDE</span><h3>{ubsName(item)}</h3><p><i className="pi pi-map-marker" /> {ubsCity(item) || 'Município não informado'}</p><p><i className="pi pi-id-card" /> CNES: {cnes || 'Não informado'}</p>{distances[cnes] != null && <p><i className="pi pi-compass" /> <strong>{distances[cnes].toFixed(1)} km</strong> aproximadamente</p>}</div><div className="unit-actions"><button className="btn btn-outline" onClick={()=>showServices(cnes)} disabled={!cnes}><i className="pi pi-list"/> {selected===cnes?'Ocultar serviços':'Ver serviços'}</button>{!administrador && <button className="btn btn-primary" disabled={!cnes} onClick={()=>navigate('/app/agendar',{state:{unidadeId:cnes}})}>Selecionar <i className="pi pi-arrow-right"/></button>}</div>{selected===cnes && <div className="unit-services">{servicesLoading?<Loading label="Carregando serviços..."/>:servicesError?<Alert type="error">{servicesError}</Alert>:(services[cnes]?.length?<ul>{services[cnes].map((s,i)=><li key={s?.id??i}>{s?.descricao||s?.nome||s?.tipoAgendamento?.descricao||`Serviço ${s?.id??i}`}</li>)}</ul>:<p className="muted">Nenhum serviço cadastrado para esta unidade.</p>)}</div>}</article>;
    })}</div>:<EmptyState icon="pi-map-marker" title="Nenhuma unidade encontrada" description={filter?'Tente outro termo para a pesquisa.':'Não há unidades disponíveis no extrato CNES.'}/>}
    {!administrador && !filter && filtered.length>5 && <div className="centered-action"><button className="btn btn-outline" onClick={()=>setShowAll((value)=>!value)}>{showAll?'Mostrar somente as 5 mais próximas':'Pesquisar e ver todas as UBS'}</button></div>}
  </>;
}




