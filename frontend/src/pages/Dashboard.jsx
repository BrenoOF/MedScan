import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { firstName } from '../utils/normalize.js';
import { Alert, PageHeading } from '../components/Feedback.jsx';
import { pacientesApi } from '../api/pacientes.js';
import { distanceKm, geocodeAddress } from '../api/googleMaps.js';
import { consolidarUbsLins } from '../data/cnesLins.js';
import { ubsId, ubsName } from '../utils/normalize.js';

export default function Dashboard() {
  const { user } = useAuth();
  const [nearby,setNearby]=useState([]);
  const [error,setError]=useState('');
  const navigate=useNavigate();
  useEffect(()=>{
    let mounted=true;
    (async()=>{
      try{
        const cep=(await pacientesApi.perfil())?.paciente?.endereco?.cep;
        const origin=await geocodeAddress(`CEP ${cep}, Brasil`);
        const units=consolidarUbsLins().map((unit)=>({...unit,distance:distanceKm(origin,unit)}))
          .sort((a,b)=>a.distance-b.distance).slice(0,5);
        if(mounted)setNearby(units);
      }catch(cause){if(mounted)setError(cause.message||'Não foi possível localizar as UBS próximas.');}
    })();
    return()=>{mounted=false;};
  },[]);
  return <><PageHeading eyebrow="ÁREA DO PACIENTE" title={`Olá, ${firstName(user)}!`} description="Que bom ter você por aqui. O que você gostaria de fazer hoje?" />
    <div className="welcome-banner"><div><span className="white-kicker">SEU ESPAÇO DE CUIDADO</span><h2>Mais facilidade para encontrar o atendimento que você precisa.</h2><p>Consulte unidades e serviços disponíveis e acompanhe seus pedidos com transparência.</p><Link className="btn btn-white" to="/app/ubs">Encontrar unidade <i className="pi pi-arrow-right"/></Link></div><div className="welcome-illustration"><i className="pi pi-heart-fill"/><div className="care-ring"></div></div></div>
     {error&&<Alert type="error">{error}</Alert>}
     <div className="section-heading compact"><h2>UBS próximas</h2><p>As 5 unidades mais próximas do CEP cadastrado no seu perfil.</p></div>
     {nearby.length>0&&<div className="quick-grid nearby-grid">{nearby.map((unit)=><article className="quick-card" key={ubsId(unit)}><span className="quick-icon turquoise"><i className="pi pi-map-marker"/></span><h3>{ubsName(unit)}</h3><p>{unit.distance.toFixed(1)} km aproximadamente · CNES {ubsId(unit)}</p><button className="btn btn-primary btn-small" onClick={()=>navigate('/app/agendar',{state:{unidadeId:ubsId(unit)}})}>Selecionar UBS</button></article>)}</div>}
     <div className="section-heading compact"><h2>Acesso rápido</h2><p>Escolha uma das opções abaixo para continuar.</p></div>
    <div className="quick-grid"><Link to="/app/ubs" className="quick-card"><span className="quick-icon turquoise"><i className="pi pi-map-marker"/></span><h3>Unidades de saúde</h3><p>Consulte as UBS e os serviços oferecidos.</p><span className="quick-arrow"><i className="pi pi-arrow-right"/></span></Link><Link to="/app/agendar" className="quick-card"><span className="quick-icon blue"><i className="pi pi-calendar-plus"/></span><h3>Solicitar atendimento</h3><p>Informe suas necessidades e a unidade desejada.</p><span className="quick-arrow"><i className="pi pi-arrow-right"/></span></Link><Link to="/app/agendamentos" className="quick-card"><span className="quick-icon lilac"><i className="pi pi-clock"/></span><h3>Meus agendamentos</h3><p>Consulte solicitações e seus respectivos status.</p><span className="quick-arrow"><i className="pi pi-arrow-right"/></span></Link><Link to="/app/perfil" className="quick-card"><span className="quick-icon yellow"><i className="pi pi-user"/></span><h3>Meu perfil</h3><p>Confira seus dados cadastrais.</p><span className="quick-arrow"><i className="pi pi-arrow-right"/></span></Link></div>
     <div className="section-heading compact" style={{marginTop:36}}><h2>Informações do sistema</h2><p>Consulte seus agendamentos pelo menu ou acompanhe uma nova solicitação.</p></div>
  </>;
}



