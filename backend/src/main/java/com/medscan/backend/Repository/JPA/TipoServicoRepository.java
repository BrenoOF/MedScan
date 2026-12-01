package com.medscan.backend.Repository.JPA;

import com.medscan.backend.DTO.Response.TipoServicoCatalogoResponse;
import com.medscan.backend.Model.TipoServico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TipoServicoRepository extends JpaRepository<TipoServico, Long> {

    List<TipoServico> findByUnidadeSaudeCnesEquals(Long unidadeSaudeCnes);

    Optional<TipoServico> findByIdAndUnidadeSaudeCnes(Long id, Long cnes);

    @Query("""
            select new com.medscan.backend.DTO.Response.TipoServicoCatalogoResponse(servico.id, tipo.descricao)
            from TipoServico servico join servico.tipoAgendamento tipo
            where servico.unidadeSaude.cnes = :cnes
            order by tipo.descricao, servico.id
            """)
    List<TipoServicoCatalogoResponse> buscarPorCnes(@Param("cnes") Long cnes);
}
