package com.medscan.backend.DTO.Request;

import java.time.LocalDate;

public record PacienteCadastroRequest(
        String nome,
        String email,
        String senha,
        String telefone,
        String cpf,
        LocalDate dataNascimento,
        String genero,
        String logradouro,
        String numero,
        String bairro,
        String cidade,
        String uf,
        String cep,
        String complemento
) {
}