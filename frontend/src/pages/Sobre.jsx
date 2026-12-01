import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeForRole } from '../components/Layout.jsx';

const features = [
  { icon:'pi pi-database', text:'Dados Oficiais do CNES' },
  { icon:'pi pi-map-marker', text:'Localização Precisa' },
  { icon:'pi pi-clock', text:'Agendamento Digital' },
  { icon:'pi pi-shield', text:'Informações Verificadas' },
];

export default function Sobre(){
  const {status,role}=useAuth();
  const canSchedule=status!=='authenticated'||role==='paciente';
  const actionPath=status!=='authenticated'?'/login':role==='paciente'?'/app/ubs':homeForRole(role);
  return <div className="about-page">
    <header className="public-header wrap">
      <Link to="/" className="public-logo"><img src="/a.png" alt="MedScan"/></Link>
      <Link to={status==='authenticated'?homeForRole(role):'/'} className="btn btn-outline"><i className="pi pi-arrow-left"/> Voltar</Link>
    </header>
    <main className="wrap about-content">
      <section className="welcome-banner about-hero">
        <div><span className="white-kicker">ODS 3 — SAÚDE E BEM-ESTAR</span><h1>Sobre o MedScan</h1><p>Transformando o acesso à saúde através da tecnologia.</p></div>
        <div className="welcome-illustration"><i className="pi pi-heart-fill"/><div className="care-ring"/></div>
      </section>

      <section className="card about-mission">
        <div className="profile-section-heading"><span><i className="pi pi-bullseye"/></span><div><h2>Nossa Missão</h2></div></div>
        <p>O MedScan nasceu com a missão de tornar o acesso à informação em saúde mais simples, confiável e transparente. Integrado diretamente aos dados oficiais do CNES, nosso sistema oferece uma pesquisa precisa de hospitais, UBS e diversas unidades de saúde em todo o país.</p>
        <div className="about-features">{features.map((feature)=><div className="feature-badge" key={feature.text}><i className={feature.icon}/><span>{feature.text}</span></div>)}</div>
      </section>

      <section>
        <div className="section-heading"><span className="eyebrow">NOSSOS VALORES</span><h2>No Que Acreditamos</h2></div>
        <div className="about-grid">
          <article className="card"><span className="quick-icon blue"><i className="pi pi-search"/></span><h2>Transparência</h2><p>Acreditamos que encontrar atendimento não deve ser difícil. Por isso, reunimos em um único lugar dados atualizados, completos e verificados, ajudando cidadãos, profissionais e gestores a tomarem decisões mais seguras.</p></article>
          <article className="card"><span className="quick-icon turquoise"><i className="pi pi-users"/></span><h2>Acesso Universal</h2><p>Trabalhamos para que cada pessoa tenha acesso rápido e real às informações de que precisa — porque saúde começa com clareza.</p></article>
          <article className="card"><span className="quick-icon lilac"><i className="pi pi-thumbs-up"/></span><h2>Simplicidade</h2><p>Construímos uma plataforma voltada para o agendamento digital, buscando facilitar o acesso à saúde e reduzir a sobrecarga em atendimentos presenciais.</p></article>
        </div>
      </section>

      <section className="about-authors card">
        <div className="about-authors-image">
          <img src="/autores.jpeg" alt="Breno, Jade, Rafaela e Isa juntos" />
        </div>
        <div className="about-authors-copy">
          <span className="eyebrow">QUEM FAZ ACONTECER</span>
          <h2>Por trás do MedScan</h2>
          <p>O MedScan é fruto de um sonho construído em conjunto por Breno, Jade, Rafaela e Isa. Cada ideia, cada conversa e cada etapa dessa caminhada ajudou a transformar um projeto em uma experiência feita para aproximar pessoas do cuidado em saúde.</p>
          <p>A Isa seguiu um novo caminho ainda no primeiro ano, mas sua presença continua fazendo parte da nossa história e permanece guardada com carinho em nossos corações. Este projeto carrega um pouco de cada pessoa que acreditou nele.</p>
          <p>Sem união, dedicação e apoio mútuo, nada disso seria possível. O MedScan existe porque foi criado por pessoas que escolheram sonhar juntas.</p>
        </div>
      </section>

      <section className="public-cta about-cta"><div><span className="eyebrow">COMECE AGORA</span><h2>Pronto para Começar?</h2><p>{canSchedule?'Agende sua consulta de forma simples e rápida.':'Continue para o seu painel de trabalho.'}</p></div><Link className="btn btn-primary btn-large" to={actionPath}><i className={canSchedule?'pi pi-calendar':'pi pi-arrow-right'}/> {canSchedule?'Começar Agendamento':'Ir para o painel'}</Link></section>
    </main>
  </div>;
}
