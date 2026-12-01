package com.medscan.backend.DTO.Request;

public record PerfilAtualizarRequest(
        String nome, String telefone, String senhaAtual, String novaSenha, String confirmacaoNovaSenha,
        String genero, String cep, String logradouro, String numero, String bairro,
        String cidade, String uf, String complemento
) {
}
