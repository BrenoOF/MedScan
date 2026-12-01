import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { agendamentosApi } from '../api/agendamentos.js';
import { listFrom, formatDate, statusLabel } from '../utils/normalize.js';
import { Alert, EmptyState, Loading, PageHeading, StatusBadge } from '../components/Feedback.jsx';

export default function Agendamentos() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ativo = true;
    agendamentosApi.meus().then((resposta) => {
      if (ativo) setItems(listFrom(resposta, ['agendamentos']));
    }).catch((erro) => {
      if (ativo) setError(erro.message);
    }).finally(() => {
      if (ativo) setLoading(false);
    });
    return () => { ativo = false; };
  }, []);

  return <>
    <PageHeading
      eyebrow="ACOMPANHAMENTO"
      title="Meus agendamentos"
      description="Acompanhe as solicitações registradas em sua conta."
      action={<Link className="btn btn-primary" to="/app/agendar"><i className="pi pi-plus" /> Nova solicitação</Link>}
    />

    {error && <Alert type="error">{error}</Alert>}
    {loading ? <Loading /> : items.length ? (
      <div className="card table-scroll">
        <table className="data-table">
          <thead><tr><th>Código</th><th>Unidade / serviço</th><th>Data</th><th>Status</th></tr></thead>
          <tbody>
            {items.map((item) => <tr key={item.id}>
              <td>#{item.id}</td>
              <td><strong>{item.unidadeSaude?.nome || 'UBS não informada'}</strong><small>{item.tipoServico?.descricao || 'Serviço não informado'}</small></td>
              <td>{formatDate(item.diaAgendamento)}{item.horaAgendamento && <small>{item.horaAgendamento.slice(0, 5)}</small>}</td>
              <td><StatusBadge status={statusLabel(item.status)} /></td>
            </tr>)}
          </tbody>
        </table>
      </div>
    ) : !error && <EmptyState
      icon="pi-calendar"
      title="Nenhum agendamento encontrado"
      description="Quando houver solicitações registradas, elas aparecerão aqui."
      action="/app/ubs"
      actionLabel="Ver unidades"
    />}
  </>;
}
