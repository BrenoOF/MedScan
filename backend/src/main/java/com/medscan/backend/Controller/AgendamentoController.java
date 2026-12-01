package com.medscan.backend.Controller;

import com.medscan.backend.DTO.Request.AgendamentoRequest;
import com.medscan.backend.DTO.Request.AgendamentoStatusRequest;
import com.medscan.backend.DTO.Response.AgendamentoResponse;
import com.medscan.backend.Service.AgendamentoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/agendamento")
@RequiredArgsConstructor
public class AgendamentoController {

    private final AgendamentoService agendamentoService;

    @PostMapping("/agendamentoNew")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, AgendamentoResponse> criar(@RequestBody AgendamentoRequest request,
                                                   Authentication auth) {
        return Map.of("agendamento", agendamentoService.criarAgendamento(request, auth.getName()));
    }

    @GetMapping("/agendamentoPacienteList")
    public Map<String, List<AgendamentoResponse>> listarPaciente(Authentication auth) {
        return Map.of("agendamentos", agendamentoService.listarDoPaciente(auth.getName()));
    }

    @PostMapping("/porUnidade")
    public Map<String, List<AgendamentoResponse>> listarUnidades(Authentication auth) {
        return Map.of("agendamentos", agendamentoService.listarPorUnidade(auth));
    }

    @PostMapping("/alterarStatus")
    public Map<String, AgendamentoResponse> alterarStatus(@RequestBody AgendamentoStatusRequest request,
                                                          Authentication auth) {
        return Map.of("agendamento", agendamentoService.mudarStatus(request, auth.getName()));
    }
}
