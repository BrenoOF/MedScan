package com.medscan.backend.Service;

import com.medscan.backend.DTO.Request.BuscaAtivaRequest;
import com.medscan.backend.DTO.Response.BuscaAtivaResponse;
import com.medscan.backend.Model.BuscaAtiva;
import com.medscan.backend.Repository.JPA.BuscaAtivaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BuscaAtivaService {

    private final BuscaAtivaRepository buscaAtivaRepository;

    @PreAuthorize("isAuthenticated()")
    @Transactional(readOnly = true)
    public List<BuscaAtivaResponse> listar(Long id) {
        Authentication autenticacao = SecurityContextHolder.getContext().getAuthentication();
        Set<String> permissoes = autenticacao.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toSet());
        boolean admin = permissoes.contains("ROLE_ADMIN") || permissoes.contains("ROLE_ADMINISTRADOR");
        boolean gerenciaAvulsas = admin && (permissoes.contains("CRIARBUSCAATIVA")
                || permissoes.contains("DELETARBUSCAATIVA"));

        return buscaAtivaRepository.listarAcessiveis(id, autenticacao.getName(),
                        permissoes.contains("ROLE_PACIENTE"), permissoes.contains("ROLE_ATENDENTE"), gerenciaAvulsas)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ADMINISTRADOR') and hasAuthority('CRIARBUSCAATIVA')")
    public BuscaAtivaResponse criar(BuscaAtivaRequest request) {
        String descricao = request.descricao() == null ? "" : request.descricao().trim();
        if (descricao.isEmpty() || descricao.length() > 255) {
            throw new IllegalArgumentException("Informe uma descrição de até 255 caracteres.");
        }

        BuscaAtiva buscaAtiva = new BuscaAtiva();
        buscaAtiva.setDescricao(descricao);
        return toResponse(buscaAtivaRepository.save(buscaAtiva));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'ADMINISTRADOR') and hasAuthority('DELETARBUSCAATIVA')")
    @Transactional
    public void deletar(Long id) {
        if (buscaAtivaRepository.deletarAvulsa(id) == 0) {
            throw new IllegalArgumentException("Busca ativa avulsa não encontrada.");
        }
    }

    private BuscaAtivaResponse toResponse(BuscaAtiva buscaAtiva) {
        return new BuscaAtivaResponse(buscaAtiva.getId(), null, buscaAtiva.getDescricao());
    }
}
