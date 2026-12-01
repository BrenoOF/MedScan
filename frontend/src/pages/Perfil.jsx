import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { pacientesApi } from '../api/pacientes.js';
import { usuariosApi } from '../api/usuarios.js';
import { buscarEnderecoPorCep } from '../api/cep.js';
import { Alert, Loading, PageHeading } from '../components/Feedback.jsx';

function montarFormulario(usuario, paciente) {
  return {
    nome: usuario?.nome ?? '',
    telefone: usuario?.telefone ?? '',
    senhaAtual: '',
    novaSenha: '',
    confirmacaoNovaSenha: '',
    cpf: paciente?.cpf ?? '',
    dataNascimento: paciente?.dataNascimento ?? '',
    genero: paciente?.genero ?? 'Outro',
    cep: paciente?.endereco?.cep ?? '',
    logradouro: paciente?.endereco?.logradouro ?? '',
    numero: paciente?.endereco?.numero ?? '',
    bairro: paciente?.endereco?.bairro ?? '',
    cidade: paciente?.endereco?.cidade ?? '',
    uf: paciente?.endereco?.uf ?? '',
    complemento: paciente?.endereco?.complemento ?? '',
  };
}

export default function Perfil() {
  const { user, role, atualizarUsuario } = useAuth();
  const ehPaciente = role === 'paciente';
  const usuarioId = user?.id;
  const [paciente, setPaciente] = useState(null);
  const [rascunho, setRascunho] = useState(null);
  const [loading, setLoading] = useState(ehPaciente);
  const [saving, setSaving] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const confirmacao = useRef(null);
  const consultaCep = useRef(0);

  const confirmado = montarFormulario(paciente?.usuario ?? user, paciente);
  const editing = rascunho !== null;
  const form = rascunho ?? confirmado;

  useEffect(() => {
    setLoading(ehPaciente);
    setPaciente(null);
    setRascunho(null);
    setError('');
    setSuccess('');
    if (!ehPaciente) return;

    let ativo = true;
    pacientesApi.perfil().then((resposta) => {
      const paciente = resposta?.paciente;
      if (!paciente?.id) throw new Error('Perfil de paciente não encontrado.');
      if (ativo) setPaciente(paciente);
    }).catch((erro) => {
      if (ativo) setError(erro.message);
    }).finally(() => {
      if (ativo) setLoading(false);
    });

    return () => { ativo = false; };
  }, [ehPaciente, usuarioId]);

  function update(key, value) {
    setRascunho((atual) => ({ ...atual, [key]: value }));
    setError('');
    setSuccess('');
  }

  function cancelarEdicao() {
    consultaCep.current++;
    setBuscandoCep(false);
    setRascunho(null);
    setError('');
  }

  async function lookupCep() {
    const pedido = ++consultaCep.current;
    const cep = form.cep;
    setBuscandoCep(true);
    setError('');
    try {
      const endereco = await buscarEnderecoPorCep(cep);
      if (pedido === consultaCep.current) {
        setRascunho((atual) => atual?.cep === cep ? { ...atual, ...endereco } : atual);
      }
    } catch (erro) {
      if (pedido === consultaCep.current) setError(erro.message);
    } finally {
      if (pedido === consultaCep.current) setBuscandoCep(false);
    }
  }

  const alterandoSenha = Boolean(form.senhaAtual || form.novaSenha || form.confirmacaoNovaSenha);

  function abrirConfirmacao(event) {
    event.preventDefault();
    if (!editing || saving || buscandoCep) return;
    setError('');
    setSuccess('');

    if (alterandoSenha && (!form.senhaAtual || !form.novaSenha || !form.confirmacaoNovaSenha)) {
      setError('Informe a senha atual, a nova senha e a confirmação.');
      return;
    }
    if (alterandoSenha && form.novaSenha !== form.confirmacaoNovaSenha) {
      setError('A confirmação precisa ser igual à nova senha.');
      return;
    }

    confirmacao.current.showModal();
  }

  async function salvar() {
    if (saving) return;

    const conta = { nome: form.nome.trim(), telefone: form.telefone.trim() };
    if (alterandoSenha) {
      conta.senhaAtual = form.senhaAtual;
      conta.novaSenha = form.novaSenha;
      conta.confirmacaoNovaSenha = form.confirmacaoNovaSenha;
    }

    setSaving(true);
    try {
      if (ehPaciente) {
        const resposta = await pacientesApi.atualizar({
          ...conta,
          genero: form.genero,
          cep: form.cep.trim(),
          logradouro: form.logradouro.trim(),
          numero: form.numero.trim(),
          bairro: form.bairro.trim(),
          cidade: form.cidade.trim(),
          uf: form.uf.trim(),
          complemento: form.complemento.trim(),
        });
        if (!resposta?.paciente?.id || !resposta.paciente.usuario?.id) {
          throw new Error('Não foi possível confirmar a atualização do perfil.');
        }
        setPaciente(resposta.paciente);
        atualizarUsuario(resposta.paciente.usuario);
      } else {
        const resposta = await usuariosApi.atualizarPerfil(conta);
        if (!resposta?.usuario?.id) throw new Error('Não foi possível confirmar a atualização da conta.');
        atualizarUsuario(resposta.usuario);
      }
      setRascunho(null);
      setSuccess('Perfil atualizado com sucesso.');
    } catch (erro) {
      setError(erro.message || 'Não foi possível atualizar o perfil.');
    } finally {
      confirmacao.current?.close();
      setSaving(false);
    }
  }

  return <>
    <PageHeading eyebrow="MINHA CONTA" title="Dados do perfil" description="Consulte e atualize suas informações." action={!editing && !loading && (!ehPaciente || paciente) && <button className="btn btn-primary" onClick={() => { setRascunho(confirmado); setSuccess(''); }}><i className="pi pi-pencil"/> Editar perfil</button>}/>
    {error&&<Alert type="error" onClose={()=>setError('')}>{error}</Alert>}
    {success&&<Alert type="success">{success}</Alert>}
    {loading?<Loading/>:<div className="profile-layout">
      <section className="card profile-summary">
        <div className="profile-avatar">{(confirmado.nome || 'U').charAt(0).toUpperCase()}</div>
        <h2>{confirmado.nome || 'Usuário'}</h2><p>{user?.email||'E-mail não informado'}</p>
        <span className="profile-tag">{role==='administrador'?'Administrador':role==='atendente'?'Atendente':'Paciente'}</span>
      </section>
      <section className="card profile-details">
        <div className="card-heading"><h2>Informações do perfil</h2><p>Confira seus dados e atualize apenas o que for necessário.</p></div>
        <form className="profile-form" onSubmit={abrirConfirmacao}>
          <div className="profile-form-section">
            <div className="profile-section-heading"><span><i className="pi pi-user"/></span><div><h3>Dados da conta</h3><p>Informações usadas para contato e identificação da conta.</p></div></div>
            <div className="form-grid two">
             <label className="field"><span>Nome <b>*</b></span><input required disabled={!editing} value={form.nome} onChange={e=>update('nome',e.target.value)}/></label>
             <label className="field"><span>Telefone</span><input disabled={!editing} value={form.telefone} onChange={e=>update('telefone',e.target.value)}/></label>
             <label className="field field-wide"><span>E-mail</span><input disabled value={user?.email||''}/><small>O e-mail não pode ser alterado para preservar sua sessão.</small></label>
            </div>
          </div>
          {ehPaciente && <>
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
               <label className="field"><span>CEP <b>*</b></span><div className="field-inline"><input required disabled={!editing} value={form.cep} onChange={e=>update('cep',e.target.value)}/>{editing&&<button type="button" className="btn btn-outline" onClick={lookupCep} disabled={buscandoCep}>{buscandoCep ? 'Buscando...' : 'Buscar'}</button>}</div></label>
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
            <div className="form-grid two">
              <label className="field"><span>Senha atual</span><input type="password" autoComplete="current-password" value={form.senhaAtual} onChange={(event) => update('senhaAtual', event.target.value)} /></label>
              <label className="field"><span>Nova senha</span><input type="password" minLength={6} autoComplete="new-password" value={form.novaSenha} onChange={(event) => update('novaSenha', event.target.value)} /></label>
              <label className="field"><span>Confirme a nova senha</span><input type="password" autoComplete="new-password" value={form.confirmacaoNovaSenha} onChange={(event) => update('confirmacaoNovaSenha', event.target.value)} /></label>
            </div>
          </div>}
          {editing && <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={cancelarEdicao}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={saving || buscandoCep}>Salvar alterações</button>
          </div>}
        </form>
      </section>
    </div>}
    <dialog
      ref={confirmacao}
      className="card"
      aria-labelledby="confirmar-perfil-titulo"
      aria-describedby="confirmar-perfil-descricao"
      onCancel={(event) => { if (saving) event.preventDefault(); }}
    >
      <div className="card-heading">
        <h2 id="confirmar-perfil-titulo">Salvar alterações?</h2>
        <p id="confirmar-perfil-descricao">As alterações serão aplicadas ao seu perfil.</p>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-outline" autoFocus disabled={saving} onClick={() => confirmacao.current.close()}>Voltar</button>
        <button type="button" className="btn btn-primary" disabled={saving} onClick={salvar}>{saving ? 'Salvando...' : 'Confirmar'}</button>
      </div>
    </dialog>
  </>;
}
