import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { pacientesApi } from '../api/pacientes.js';
import { Alert, Loading, PageHeading } from '../components/Feedback.jsx';

export default function Perfil() {
  const { user, role } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(role === 'paciente');
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'paciente') {
      setLoading(false);
      return undefined;
    }

    let mounted = true;
    pacientesApi.perfil()
        .then((data) => {
          if (!mounted) return;
          const paciente = data?.paciente;
          if (!paciente?.id) {
            throw new Error('O servidor não confirmou um perfil de paciente válido.');
          }
          setProfile(paciente);
        })
        .catch((cause) => {
          if (mounted) {
            setProfile(null);
            setError(cause.message || 'Não foi possível consultar o perfil.');
          }
        })
        .finally(() => {
          if (mounted) setLoading(false);
        });

    return () => { mounted = false; };
  }, [role]);

  const cadastro = profile?.id ? 'Perfil localizado' : 'Perfil não confirmado';

  return <>
    <PageHeading eyebrow="MINHA CONTA" title="Dados do perfil" description="Consulte as informações confirmadas pelo servidor." />
    <div className="profile-layout">
      <section className="card profile-summary">
        <div className="profile-avatar">{(user?.nome || 'U').charAt(0).toUpperCase()}</div>
        <h2>{user?.nome || 'Usuário'}</h2>
        <p>{user?.email || 'E-mail não informado'}</p>
        <span className="profile-tag">{role === 'administrador' ? 'Administrador' : role === 'atendente' ? 'Atendente' : 'Paciente'}</span>
        <div className="profile-mini">
          <div><span>ID de usuário</span><strong>{user?.id ?? 'Não informado'}</strong></div>
          <div><span>Cadastro</span><strong>{role === 'paciente' ? cadastro : 'Usuário autenticado'}</strong></div>
        </div>
      </section>
      <section className="card profile-details">
        <div className="card-heading"><h2>Informações pessoais</h2><p>Dados fornecidos pelo servidor autenticado.</p></div>
        {loading ? <Loading /> : <>
          <div className="info-list">
            <div><span>Nome</span><strong>{user?.nome || 'Não informado'}</strong></div>
            <div><span>E-mail</span><strong>{user?.email || 'Não informado'}</strong></div>
            {role === 'paciente' && profile?.id && <>
              <div><span>CPF</span><strong>{profile.cpf || 'Não informado'}</strong></div>
              <div><span>Data de nascimento</span><strong>{profile.dataNascimento || 'Não informada'}</strong></div>
              <div><span>Gênero</span><strong>{profile.genero || 'Não informado'}</strong></div>
            </>}
          </div>
          {error && <Alert type="error">{error}</Alert>}
          {role !== 'paciente' && <Alert type="info">A edição de perfis administrativos depende de autorização específica no backend.</Alert>}
        </>}
      </section>
    </div>
  </>;
}