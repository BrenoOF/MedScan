package com.medscan.backend.Service;

import com.medscan.backend.DTO.Request.AgendamentoRequest;
import com.medscan.backend.DTO.Request.AgendamentoStatusRequest;
import com.medscan.backend.DTO.Response.AgendamentoResponse;
import com.medscan.backend.DTO.Response.TipoServicoCatalogoResponse;
import com.medscan.backend.Model.Agendamento;
import com.medscan.backend.Model.Atendente;
import com.medscan.backend.Model.BuscaAtiva;
import com.medscan.backend.Model.Paciente;
import com.medscan.backend.Model.TipoServico;
import com.medscan.backend.Model.UnidadeSaude;
import com.medscan.backend.Repository.JPA.AgendamentoRepository;
import com.medscan.backend.Repository.JPA.AtendenteRepository;
import com.medscan.backend.Repository.JPA.BuscaAtivaRepository;
import com.medscan.backend.Repository.JPA.PacienteRepository;
import com.medscan.backend.Repository.JPA.TipoServicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AgendamentoService {

    private static final ZoneId FUSO_MEDSCAN = ZoneId.of("America/Sao_Paulo");
    private static final Sort ORDEM = Sort.by(Sort.Direction.DESC, "diaAgendamento", "horaAgendamento", "id");

    private final AgendamentoRepository agendamentoRepository;
    private final PacienteRepository pacienteRepository;
    private final AtendenteRepository atendenteRepository;
    private final TipoServicoRepository tipoServicoRepository;
    private final BuscaAtivaRepository buscaAtivaRepository;

    @PreAuthorize("hasRole('PACIENTE')")
    @Transactional
    public AgendamentoResponse criarAgendamento(AgendamentoRequest request, String email) {
        LocalDateTime agora = LocalDateTime.now(FUSO_MEDSCAN);
        String descricao = request.descricaoBuscaAtiva() == null ? "" : request.descricaoBuscaAtiva().strip();
        String sintomas = request.sintomas() == null ? "" : request.sintomas().strip();
        validarSolicitacao(request, agora.toLocalDate(), descricao, sintomas);

        Paciente paciente = pacienteLogado(email);
        TipoServico servico = tipoServicoRepository.findByIdAndUnidadeSaudeCnes(
                        request.tipoServicoId(), request.unidadeCnes())
                .orElseThrow(() -> new IllegalArgumentException("O serviço não está cadastrado para a UBS selecionada"));

        BuscaAtiva buscaAtiva = new BuscaAtiva();
        buscaAtiva.setDescricao(descricao);

        Agendamento agendamento = new Agendamento();
        agendamento.setPaciente(paciente);
        agendamento.setTipoServico(servico);
        agendamento.setBuscaAtiva(buscaAtivaRepository.save(buscaAtiva));
        agendamento.setDiaAgendamento(request.diaAgendamento());
        agendamento.setHoraAgendamento(request.horaAgendamento());
        agendamento.setEscalaDor(request.escalaDor());
        agendamento.setSintomas(sintomas);
        agendamento.setDiaCadastro(agora.toLocalDate());
        agendamento.setHoraCadastro(agora.toLocalTime());
        agendamento.setStatus(Agendamento.Status.PENDENTE);

        return toResponse(agendamentoRepository.save(agendamento), true);
    }

    @PreAuthorize("hasRole('PACIENTE')")
    @Transactional(readOnly = true)
    public List<AgendamentoResponse> listarDoPaciente(String email) {
        return agendamentoRepository.findAllByPacienteId(pacienteLogado(email).getId(), ORDEM)
                .stream()
                .map(agendamento -> toResponse(agendamento, true))
                .toList();
    }

    @PreAuthorize("hasAnyRole('ATENDENTE', 'ADMIN', 'ADMINISTRADOR')")
    @Transactional(readOnly = true)
    public List<AgendamentoResponse> listarPorUnidade(Authentication auth) {
        boolean administrador = auth.getAuthorities().stream()
                .anyMatch(authority -> List.of("ROLE_ADMIN", "ROLE_ADMINISTRADOR").contains(authority.getAuthority()));

        if (administrador) {
            return agendamentoRepository.findAll(ORDEM).stream()
                    .map(agendamento -> toResponse(agendamento, false))
                    .toList();
        }

        List<Long> unidades = atendenteRepository.findAllByUsuarioEmailEqualsIgnoreCase(auth.getName())
                .stream()
                .map(atendente -> atendente.getUnidadeSaude().getCnes())
                .distinct()
                .toList();

        if (unidades.isEmpty()) {
            throw new AccessDeniedException("Atendente sem vínculo com uma UBS");
        }

        return agendamentoRepository.listarPorUnidades(unidades).stream()
                .map(agendamento -> toResponse(agendamento, true))
                .toList();
    }

    @PreAuthorize("hasRole('ATENDENTE') and !hasAnyRole('ADMIN', 'ADMINISTRADOR')")
    @Transactional
    public AgendamentoResponse mudarStatus(AgendamentoStatusRequest request, String email) {
        if (request.id() == null || request.id() <= 0 ||
                (request.status() != Agendamento.Status.AGENDADO && request.status() != Agendamento.Status.REJEITADO)) {
            throw new IllegalArgumentException("Informe o agendamento e o status AGENDADO ou REJEITADO");
        }

        Agendamento agendamento = agendamentoRepository.buscarParaAtualizar(request.id())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Agendamento não encontrado"));
        UnidadeSaude unidade = unidadeDoAgendamento(agendamento);
        if (unidade == null) {
            throw new AccessDeniedException("Agendamento sem UBS identificada");
        }

        Atendente atendente = atendenteRepository
                .findFirstByUsuarioEmailEqualsIgnoreCaseAndUnidadeSaudeCnesOrderById(email, unidade.getCnes())
                .orElseThrow(() -> new AccessDeniedException("Atendente sem vínculo com a UBS do agendamento"));

        if (agendamento.getStatus() != Agendamento.Status.PENDENTE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "O agendamento já foi analisado");
        }
        if (request.status() == Agendamento.Status.AGENDADO) {
            agendamento.setAtendente(atendente);
        }

        agendamento.setStatus(request.status());
        return toResponse(agendamento, true);
    }

    private Paciente pacienteLogado(String email) {
        return pacienteRepository.findByUsuarioEmailEqualsIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil de paciente não encontrado"));
    }

    private void validarSolicitacao(AgendamentoRequest request, LocalDate hoje, String descricao, String sintomas) {
        if (request.unidadeCnes() == null || request.unidadeCnes() <= 0 ||
                request.tipoServicoId() == null || request.tipoServicoId() <= 0) {
            throw new IllegalArgumentException("Selecione uma UBS e um serviço");
        }
        if (request.diaAgendamento() == null || request.diaAgendamento().isBefore(hoje) ||
                request.horaAgendamento() == null) {
            throw new IllegalArgumentException("Informe a data desejada a partir de hoje e o horário");
        }
        if (request.escalaDor() == null || request.escalaDor() < 0 || request.escalaDor() > 10) {
            throw new IllegalArgumentException("A escala de dor deve estar entre 0 e 10");
        }
        if (descricao.length() < 5 || descricao.length() > 255 || sintomas.length() > 500) {
            throw new IllegalArgumentException("Informe um motivo de 5 a 255 caracteres e até 500 caracteres de sintomas");
        }
    }

    private UnidadeSaude unidadeDoAgendamento(Agendamento agendamento) {
        if (agendamento.getTipoServico() != null) {
            return agendamento.getTipoServico().getUnidadeSaude();
        }
        return agendamento.getAtendente() == null ? null : agendamento.getAtendente().getUnidadeSaude();
    }

    private AgendamentoResponse toResponse(Agendamento agendamento, boolean incluirMotivo) {
        UnidadeSaude unidade = unidadeDoAgendamento(agendamento);
        TipoServico servico = agendamento.getTipoServico();
        Atendente atendente = agendamento.getAtendente();
        return new AgendamentoResponse(
                agendamento.getId(),
                agendamento.getPaciente().getUsuario().getNome(),
                unidade == null ? null : new AgendamentoResponse.UnidadeResumo(unidade.getCnes(), unidade.getNome()),
                servico == null ? null : new TipoServicoCatalogoResponse(
                        servico.getId(), servico.getTipoAgendamento().getDescricao()),
                atendente == null ? null : atendente.getId(),
                agendamento.getDiaAgendamento(),
                agendamento.getHoraAgendamento(),
                incluirMotivo ? agendamento.getBuscaAtiva().getDescricao() : null,
                agendamento.getStatus()
        );
    }
}
