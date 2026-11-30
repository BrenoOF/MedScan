import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { pacientesApi } from '../api/pacientes.js';
import { usuariosApi } from '../api/usuarios.js';
import { buscarEnderecoPorCep } from '../api/cep.js';
import { Alert, Loading, PageHeading } from '../components/Feedback.jsx';

const EMPTY = {
  nome:'', telefone:'', senha:'', cpf:'', dataNascimento:'', genero:'Outro',
  cep:'', logradouro:'', numero:'', bairro:'', cidade:'', uf:'', complemento:'',
};

export default function Perfil() {
  const { user, role, refresh } = useAuth();
  const [form,setForm]=useState(EMPTY);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [editing,setEditing]=useState(false);
  const [error,setError]=useState('');
  const [success,setSuccess]=useState('');

  useEffect(()=>{
    let mounted=true;
    (async()=>{
      try {
        if(role==='paciente'){
          const paciente=(await pacientesApi.perfil())?.paciente;
          if (!paciente?.id) throw new Error('Perfil de paciente não encontrado.');
          if(mounted)setForm({
            ...EMPTY,
            nome:paciente.usuario?.nome||user?.nome||'',
            telefone:paciente.usuario?.telefone||user?.telefone||'',
            cpf:paciente.cpf||'', dataNascimento:paciente.dataNascimento||'',
            genero:paciente.genero||'Outro', cep:paciente.endereco?.cep||'',
            logradouro:paciente.endereco?.logradouro||'', numero:paciente.endereco?.numero||'',
            bairro:paciente.endereco?.bairro||'', cidade:paciente.endereco?.cidade||'',
            uf:paciente.endereco?.uf||'', complemento:paciente.endereco?.complemento||'',
          });
        } else if(mounted) {
          setForm({...EMPTY,nome:user?.nome||'',telefone:user?.telefone||''});
        }
      } catch(cause){if(mounted)setError(cause.message);}
      finally{if(mounted)setLoading(false);}
    })();
    return()=>{mounted=false;};
  },[role,user?.id]);

  function update(key,value){setForm(current=>({...current,[key]:value}));setError('');setSuccess('');}
  async function lookupCep(){
    try{
      const address=await buscarEnderecoPorCep(form.cep);
      setForm(current=>({...current,...address}));
    }catch(cause){setError(cause.message);}
  }
  async function submit(event){
    event.preventDefault();setSaving(true);setError('');setSuccess('');
    try{
      if(role==='paciente') await pacientesApi.atualizar(form);
      else await usuariosApi.atualizarPerfil({nome:form.nome,telefone:form.telefone,senha:form.senha});
      await refresh();
      setForm(current=>({...current,senha:''}));
      setEditing(false);
      setSuccess('Perfil atualizado com sucesso.');
    }catch(cause){setError(cause.message||'Não foi possível atualizar o perfil.');}
    finally{setSaving(false);}
  }

  return <>
    <PageHeading eyebrow="MINHA CONTA" title="Dados do perfil" description="Consulte e atualize suas informações." action={!editing&&<button className="btn btn-primary" onClick={()=>setEditing(true)}><i className="pi pi-pencil"/> Editar perfil</button>}/>
    {error&&<Alert type="error" onClose={()=>setError('')}>{error}</Alert>}
    {success&&<Alert type="success">{success}</Alert>}
    {loading?<Loading/>:<div className="profile-layout">
      <section className="card profile-summary">
        <div className="profile-avatar">{(form.nome||'U').charAt(0).toUpperCase()}</div>
        <h2>{form.nome||'Usuário'}</h2><p>{user?.email||'E-mail não informado'}</p>
        <span className="profile-tag">{role==='administrador'?'Administrador':role==='atendente'?'Atendente':'Paciente'}</span>
      </section>
      <section className="card profile-details">
        <div className="card-heading"><h2>Informações do perfil</h2><p>Confira seus dados e atualize apenas o que for necessário.</p></div>
        <form className="profile-form" onSubmit={submit}>
          <div className="profile-form-section">
            <div className="profile-section-heading"><span><i className="pi pi-user"/></span><div><h3>Dados da conta</h3><p>Informações usadas para contato e identificação da conta.</p></div></div>
            <div className="form-grid two">
             <label className="field"><span>Nome <b>*</b></span><input required disabled={!editing} value={form.nome} onChange={e=>update('nome',e.target.value)}/></label>
             <label className="field"><span>Telefone</span><input disabled={!editing} value={form.telefone} onChange={e=>update('telefone',e.target.value)}/></label>
             <label className="field field-wide"><span>E-mail</span><input disabled value={user?.email||''}/><small>O e-mail não pode ser alterado para preservar sua sessão.</small></label>
            </div>
          </div>
          {role==='paciente'&&<>
            <div className="profile-form-section">
              <div className="profile-section-heading"><span><i className="pi pi-id-card"/></span><div><h3>Identificação</h3><p>Dados vinculados ao seu cadastro de paciente.</p></div></div>
              <div className="form-grid two">
               <label className="field"><span>CPF</span><input disabled value={form.cpf}/><small>Dado de identificação. Solicite correção ao suporte.</small></label>
               <label className="field"><span>Data de nascimento</span><input type="date" disabled value={form.dataNascimento}/><small>Dado de identificação. Solicite correção ao suporte.</small></label>
               <label className="field"><span>Gênero <b>*</b></span><select required disabled={!editing} value={form.genero} onChange={e=>update('genero',e.target.value)}><option>Masculino</option><option>Feminino</option><option>Outro</option></select></label>
              </div>
            </div>
            <div className="profile-form-section">
              <div className="profile-section-heading"><span><i className="pi pi-map-marker"/></span><div><h3>Endereço</h3><p>Utilizado para localizar as unidades de saúde mais próximas.</p></div></div>
              <div className="form-grid two">
               <label className="field"><span>CEP <b>*</b></span><div className="field-inline"><input required disabled={!editing} value={form.cep} onChange={e=>update('cep',e.target.value)}/>{editing&&<button type="button" className="btn btn-outline" onClick={lookupCep}>Buscar</button>}</div></label>
               <label className="field"><span>Logradouro <b>*</b></span><input required disabled={!editing} value={form.logradouro} onChange={e=>update('logradouro',e.target.value)}/></label>
              <label className="field"><span>Número <b>*</b></span><input required disabled={!editing} value={form.numero} onChange={e=>update('numero',e.target.value)}/></label>
              <label className="field"><span>Bairro <b>*</b></span><input required disabled={!editing} value={form.bairro} onChange={e=>update('bairro',e.target.value)}/></label>
              <label className="field"><span>Cidade <b>*</b></span><input required disabled={!editing} value={form.cidade} onChange={e=>update('cidade',e.target.value)}/></label>
              <label className="field"><span>UF <b>*</b></span><input required maxLength={2} disabled={!editing} value={form.uf} onChange={e=>update('uf',e.target.value.toUpperCase())}/></label>
               <label className="field"><span>Complemento</span><input disabled={!editing} value={form.complemento} onChange={e=>update('complemento',e.target.value)}/></label>
              </div>
            </div>
          </>}
          {editing&&<div className="profile-form-section">
            <div className="profile-section-heading"><span><i className="pi pi-lock"/></span><div><h3>Segurança</h3><p>Preencha somente se quiser trocar sua senha.</p></div></div>
            <div className="form-grid two"><label className="field"><span>Nova senha</span><input type="password" minLength={6} placeholder="Deixe vazio para manter a atual" value={form.senha} onChange={e=>update('senha',e.target.value)}/></label></div>
          </div>}
          {editing&&<div className="form-actions"><button type="button" className="btn btn-outline" onClick={()=>{setEditing(false);setForm(current=>({...current,senha:''}));}}>Cancelar</button><button className="btn btn-primary" disabled={saving}>{saving?'Salvando...':'Salvar alterações'}</button></div>}
        </form>
      </section>
    </div>}
  </>;
}
