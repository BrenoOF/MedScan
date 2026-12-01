import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { pacientesApi } from '../api/pacientes.js';
import { buscarEnderecoPorCep } from '../api/cep.js';
import { Alert } from '../components/Feedback.jsx';

const INITIAL = {
  nome: '', email: '', telefone: '', senha: '', confirmarSenha: '', cpf: '',
  dataNascimento: '', genero: '', logradouro: '', numero: '', bairro: '',
  cidade: '', uf: '', cep: '', complemento: '',
};

function dataLimiteMaioridade() {
  const data = new Date();
  data.setFullYear(data.getFullYear() - 18);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function possuiDezoitoAnos(dataNascimento) {
  return Boolean(dataNascimento) && dataNascimento <= dataLimiteMaioridade();
}

export default function CadastroPaciente() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);
  const navigate = useNavigate();
  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError('');
  };
  function validate() {
    const telefone = form.telefone.replace(/\D/g, '');
    if (step === 1 && (!form.nome.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ||
      !/^\d{10,11}$/.test(telefone) || form.senha.length < 6 || form.senha !== form.confirmarSenha)) {
      setError('Informe nome, e-mail, telefone com DDD e uma senha confirmada com pelo menos 6 caracteres.');
      return false;
    }
    const nascimento = form.dataNascimento ? new Date(`${form.dataNascimento}T00:00:00`) : null;
    if (step === 2 && (!/^\d{11}$/.test(form.cpf.replace(/\D/g, '')) || !nascimento || nascimento > new Date() || !form.genero)) {
      setError('Informe CPF, data de nascimento e gênero.');
      return false;
    }
    if (step === 2 && !possuiDezoitoAnos(form.dataNascimento)) {
      setError('É necessário ter pelo menos 18 anos para criar uma conta.');
      return false;
    }
    if (step === 3 && (!form.logradouro.trim() || !form.numero.trim() || !form.bairro.trim() ||
      !form.cidade.trim() || form.uf.trim().length !== 2 || !form.cep.trim())) {
      setError('Preencha os campos obrigatórios do endereço.');
      return false;
    }
    return true;
  }
  async function lookupCep() {
    const normalized = form.cep.replace(/\D/g, '');
    if (!normalized) return;
    if (normalized.length !== 8) {
      setError('Informe um CEP com 8 dígitos.');
      return;
    }
    setCepLoading(true);
    setError('');
    try {
      const address = await buscarEnderecoPorCep(normalized);
      setForm((current) => ({
        ...current,
        cep: address.cep,
        logradouro: address.logradouro || current.logradouro,
        bairro: address.bairro || current.bairro,
        cidade: address.cidade || current.cidade,
        uf: address.uf || current.uf,
      }));
    } catch (cause) {
      setError(cause.message || 'Não foi possível consultar o CEP.');
    } finally {
      setCepLoading(false);
    }
  }
  async function submit(event) {
    event.preventDefault();
    if (!validate() || loading) return;
    setLoading(true);
    try {
      const response = await pacientesApi.cadastro({
        nome: form.nome.trim(), email: form.email.trim().toLowerCase(),
        telefone: form.telefone.replace(/\D/g, ''), senha: form.senha,
        cpf: form.cpf.trim(), dataNascimento: form.dataNascimento, genero: form.genero,
        logradouro: form.logradouro.trim(), numero: form.numero.trim(), bairro: form.bairro.trim(),
        cidade: form.cidade.trim(), uf: form.uf.trim().toUpperCase(), cep: form.cep.trim(),
        complemento: form.complemento.trim(),
      });
      if (!response?.paciente?.id) throw new Error('Não foi possível confirmar o cadastro.');
      navigate('/login', { replace: true });
    } catch (cause) {
      setError(cause.message || 'Não foi possível concluir o cadastro.');
    } finally {
      setLoading(false);
    }
  }
  const field = (label, key, type = 'text', required = true) => (
    <label className="field"><span>{label}</span><input type={type} required={required} max={key === 'dataNascimento' ? dataLimiteMaioridade() : undefined} value={form[key]} disabled={loading} onChange={(event) => update(key, event.target.value)} /></label>
  );
  return <div className="auth-page"><div className="auth-panel"><div className="auth-top"><Link to="/"><img src="/a.png" alt="MedScan" /></Link><Link className="back-link" to="/">Voltar ao início</Link></div><div className="auth-body"><div className="auth-heading"><span className="eyebrow">CADASTRO DE PACIENTE</span><h1>Etapa {step} de 3</h1><p>Preencha seus dados para criar seu acesso.</p></div><form className="auth-form" onSubmit={step === 3 ? submit : (event) => { event.preventDefault(); if (validate()) setStep(step + 1); }}>{error && <Alert type="error">{error}</Alert>}{step === 1 && <>{field('Nome completo', 'nome')}{field('E-mail', 'email', 'email')}{field('Telefone com DDD', 'telefone', 'tel')}{field('Senha', 'senha', 'password')}{field('Confirmar senha', 'confirmarSenha', 'password')}</>}{step === 2 && <>{field('CPF', 'cpf')}{field('Data de nascimento', 'dataNascimento', 'date')}<label className="field"><span>Gênero</span><select required value={form.genero} disabled={loading} onChange={(event) => update('genero', event.target.value)}><option value="">Selecione</option><option value="Masculino">Masculino</option><option value="Feminino">Feminino</option><option value="Outro">Outro</option></select></label></>}{step === 3 && <><label className="field"><span>CEP</span><input required inputMode="numeric" maxLength={9} value={form.cep} disabled={loading||cepLoading} onChange={(event) => update('cep', event.target.value)} onBlur={lookupCep}/><small>{cepLoading?'Consultando CEP...':'O endereço será preenchido automaticamente.'}</small></label>{field('Logradouro', 'logradouro')}{field('Número', 'numero')}{field('Bairro', 'bairro')}{field('Cidade', 'cidade')}{field('UF', 'uf')}{field('Complemento', 'complemento', 'text', false)}</>}<div className="form-actions">{step > 1 && <button type="button" className="btn btn-outline" onClick={() => { setError(''); setStep(step - 1); }} disabled={loading||cepLoading}>Voltar</button>}<button className="btn btn-primary" disabled={loading||cepLoading}>{loading ? 'Enviando...' : step === 3 ? 'Concluir cadastro' : 'Próximo'}</button></div><p className="auth-switch">Já possui conta? <Link to="/login">Entrar</Link></p></form></div></div>
    <aside className="auth-aside">
      <img src="/CadastroImage.png" alt="Ilustração da plataforma MedScan" />
      <div className="auth-quote"><i className="pi pi-heart-fill" aria-hidden="true" /><h2>Conectando pessoas a um cuidado melhor.</h2><p>Informação organizada, acessível e disponível no momento certo.</p></div>
    </aside>
  </div>;
}




