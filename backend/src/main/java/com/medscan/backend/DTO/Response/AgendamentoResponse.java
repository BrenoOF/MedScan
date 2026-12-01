package com.medscan.backend.DTO.Response;

import com.medscan.backend.Model.Agendamento;

import java.time.LocalDate;
import java.time.LocalTime;

public record AgendamentoResponse(
        Long id,
        String pacienteNome,
        UnidadeResumo unidadeSaude,
        TipoServicoCatalogoResponse tipoServico,
        Long atendenteId,
        LocalDate diaAgendamento,
        LocalTime horaAgendamento,
        String descricaoBuscaAtiva,
        Agendamento.Status status
) {
    public record UnidadeResumo(Long cnes, String nome) {
    }
}
