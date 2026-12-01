package com.medscan.backend.Exception;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> semPermissao(AccessDeniedException e) {
        return ResponseEntity.status(403).body(Map.of("message", "Você não tem permissão para essa ação"));
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, Object>> credenciaisInvalidas(BadCredentialsException e) {
        return ResponseEntity.status(401).body(Map.of("message", "Usuário não encontrado ou credenciais inválidas"));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> statusHttp(ResponseStatusException e) {
        String mensagem = e.getReason() == null ? "Solicitação não concluída" : e.getReason();
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", mensagem));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> erroGenerico(RuntimeException e) {
        return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
    }
}