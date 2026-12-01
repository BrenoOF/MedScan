package com.medscan.backend.Service;

import com.medscan.backend.DTO.Response.TipoServicoCatalogoResponse;
import com.medscan.backend.Repository.JPA.TipoServicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TipoServicoService {

    private final TipoServicoRepository tipoServicoRepository;

    @PreAuthorize("isAuthenticated()")
    public List<TipoServicoCatalogoResponse> listarPorUnidade(Long cnes) {
        return tipoServicoRepository.buscarPorCnes(cnes);
    }
}