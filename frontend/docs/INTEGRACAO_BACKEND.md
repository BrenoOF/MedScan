# MedScan — integração com o Spring Boot

Em desenvolvimento, o Vite encaminha `/MedScan` para o backend local. Envie as
requisições com o cookie de sessão. O endereço padrão do Spring Boot é
`http://localhost:8080/MedScan`.

## Cadastro e sessão

| Método | Endpoint | Contrato |
|---|---|---|
| POST | `/paciente/pacienteCadastro` | Recebe os dados da conta, do paciente e do endereço. Usa o nível 3 vinculado à função Paciente. |
| POST | `/usuario/usuarioLogin` | Recebe `email` e `senha` e devolve `usuario` com o cookie de sessão. |
| GET | `/usuario/usuarioSession` | Retorna `usuario` da sessão. Sem sessão, retorna 401. |
| POST | `/usuario/usuarioLogout` | Encerra a sessão. |
| GET | `/paciente/pacientePerfil` | Retorna o perfil vinculado ao usuário da sessão. |
| POST | `/paciente/pacientePerfilAtualizar` | Atualiza nome, telefone, gênero e endereço do titular da sessão. |
| POST | `/usuario/usuarioPerfilAtualizar` | Atualiza nome e telefone da conta da sessão. |

## Agendamento

| Método | Endpoint | Contrato |
|---|---|---|
| POST | `/unidadeSaude/unidadeSaudeList` | Recebe `{}` e lista as UBS cadastradas. |
| POST | `/tipoServico/listarPorUnidade` | Recebe `unidadeId` com o CNES. Retorna `tipoServico` com `id` de TipoServico e `descricao`, ou 204 para UBS sem serviços. |
| POST | `/agendamento/agendamentoNew` | Recebe `unidadeCnes`, `tipoServicoId`, `diaAgendamento`, `horaAgendamento`, `escalaDor`, `sintomas` e `descricaoBuscaAtiva`. Retorna 201 com `agendamento`. |
| GET | `/agendamento/agendamentoPacienteList` | Retorna `agendamentos` do paciente autenticado. |
| POST | `/agendamento/porUnidade` | Retorna `agendamentos` das UBS vinculadas ao atendente. Administradores podem consultar todas. |
| POST | `/agendamento/alterarStatus` | Recebe `id` e `status` e retorna `agendamento`. Apenas atendentes da UBS podem alterar pedidos pendentes. |

O pedido nasce `PENDENTE`. A transição para `AGENDADO` atribui o atendente que
confirmou. Um atendente da mesma UBS também pode marcar um pedido pendente como
`REJEITADO`. Se dois atendentes analisarem o mesmo pedido, a segunda transição
recebe 409. A data e a hora do pedido são preferências até a confirmação.

O paciente é identificado pela sessão. O backend valida se o serviço pertence
à UBS e salva o motivo e o pedido juntos. A classificação de risco fica sem
avaliação nessa etapa. A resposta da fila contém nome do paciente, UBS,
serviço, data, horário e status. O motivo está disponível ao titular e à
equipe autorizada da UBS.

## Integrações pendentes neste pacote

- A troca de senha no perfil exige a senha atual, a nova senha e sua confirmação.
- O cliente tenta consultar `/csrf`. O backend ainda precisa oferecer a rota e habilitar a proteção CSRF para as operações com sessão.
- O filtro de usuários por ID e os formulários de gestão de UBS e serviços ainda precisam de integração administrativa.
- O cancelamento pelo paciente depende de uma regra própria de autoria, prazo e status.

Consulte `SETUP_BACKEND.md` na raiz para preparar o esquema, a conta MariaDB e
os dados mínimos necessários.
