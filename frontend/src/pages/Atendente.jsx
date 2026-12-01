import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { agendamentosApi } from '../api/agendamentos.js';
import { listFrom, formatDate, statusLabel } from '../utils/normalize.js';
import { Alert, EmptyState, Loading, PageHeading, StatusBadge } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Atendente({ dashboard = false, administrador = false }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('todos');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await agendamentosApi.porUnidade();
      setItems(listFrom(data, ['agendamentos']));
    } catch (erro) {
      setError(erro.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = items.filter((item) => filter === 'todos' || item.status === filter);
  const pendentes = items.filter((item) => item.status === 'PENDENTE').length;
  const agendados = items.filter((item) => item.status === 'AGENDADO').length;

  async function update(item, status) {
    setBusy(String(item.id));
    setError('');
    setNotice('');
    try {
      await agendamentosApi.atualizarStatus(item.id, status);
      setNotice('Status atualizado com sucesso.');
      await load();
    } catch (erro) {
      setError(erro.message);
    } finally {
      setBusy('');
    }
  }

  return <>
    <PageHeading
      eyebrow={administrador ? 'ADMINISTRAÇÃO' : 'ÁREA DO ATENDENTE'}
      title={administrador ? 'Agendamentos' : dashboard ? 'Painel de atendimento' : 'Solicitações da unidade'}
      description={administrador ? 'Consulte as solicitações de todas as unidades.' : `Olá, ${user?.nome?.split(' ')[0] || 'atendente'}. Acompanhe as solicitações da sua UBS.`}
      action={dashboard && <Link className="btn btn-primary" to="/atendente/solicitacoes">Ver solicitações <i className="pi pi-arrow-right" /></Link>}
    />

    <div className="stat-grid">
      <div className="stat-card"><span className="stat-icon blue"><i className="pi pi-inbox" /></span><span>Solicitações recebidas</span><strong>{loading || error ? '—' : items.length}</strong></div>
      <div className="stat-card"><span className="stat-icon yellow"><i className="pi pi-clock" /></span><span>Pendentes</span><strong>{loading || error ? '—' : pendentes}</strong></div>
      <div className="stat-card"><span className="stat-icon turquoise"><i className="pi pi-check-circle" /></span><span>Agendadas</span><strong>{loading || error ? '—' : agendados}</strong></div>
    </div>

    {error && <Alert type="error">{error}</Alert>}
    {notice && <Alert type="success">{notice}</Alert>}
    <div className="card">
      <div className="card-heading inline">
        <div><h2>Solicitações de atendimento</h2></div>
        <div className="compact-controls">
          <select aria-label="Filtrar solicitações por status" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="todos">Todos os status</option>
            <option value="PENDENTE">Pendentes</option>
            <option value="AGENDADO">Agendados</option>
            <option value="REJEITADO">Rejeitados</option>
          </select>
          <button className="btn btn-outline" onClick={load} disabled={loading || !!busy}><i className="pi pi-refresh" /> Atualizar</button>
        </div>
      </div>
      {loading ? <Loading /> : filtered.length ? (
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Solicitação</th><th>Paciente</th><th>Unidade / serviço</th><th>Data</th><th>Status</th>{!administrador && <th>Ações</th>}</tr></thead>
            <tbody>
              {filtered.map((item) => <tr key={item.id}>
                <td>#{item.id}{!administrador && item.descricaoBuscaAtiva && <small>{item.descricaoBuscaAtiva}</small>}</td>
                <td>{item.pacienteNome || 'Paciente não informado'}</td>
                <td><strong>{item.unidadeSaude?.nome || 'UBS não informada'}</strong><small>{item.tipoServico?.descricao || 'Serviço não informado'}</small></td>
                <td>{formatDate(item.diaAgendamento)}{item.horaAgendamento && <small>{item.horaAgendamento.slice(0, 5)}</small>}</td>
                <td><StatusBadge status={statusLabel(item.status)} /></td>
                {!administrador && <td>{item.status === 'PENDENTE' ? (
                  <div className="compact-controls">
                    <button className="btn btn-small btn-primary" disabled={!!busy} onClick={() => update(item, 'AGENDADO')}>Confirmar</button>
                    <button className="btn btn-small btn-outline" disabled={!!busy} onClick={() => update(item, 'REJEITADO')}>Rejeitar</button>
                  </div>
                ) : <span className="muted">—</span>}</td>}
              </tr>)}
            </tbody>
          </table>
        </div>
      ) : !error && <EmptyState icon="pi-clipboard" title="Nenhuma solicitação para exibir" description="Não há registros para o filtro escolhido." />}
    </div>
  </>;
}
