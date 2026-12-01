package com.medscan.backend.DTO.Request;

import com.medscan.backend.Model.Agendamento;

public record AgendamentoStatusRequest(Long id, Agendamento.Status status) {
}
