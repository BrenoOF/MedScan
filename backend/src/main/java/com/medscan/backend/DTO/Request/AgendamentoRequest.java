package com.medscan.backend.DTO.Request;

import java.time.LocalDate;
import java.time.LocalTime;

public record AgendamentoRequest(
        Long unidadeCnes,
        Long tipoServicoId,
        LocalDate diaAgendamento,
        LocalTime horaAgendamento,
        Integer escalaDor,
        String sintomas,
        String descricaoBuscaAtiva
) {
}
