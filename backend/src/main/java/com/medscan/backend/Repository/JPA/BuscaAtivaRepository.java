package com.medscan.backend.Repository.JPA;

import com.medscan.backend.Model.BuscaAtiva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BuscaAtivaRepository extends JpaRepository<BuscaAtiva, Long> {

    @Query("""
            select busca from BuscaAtiva busca
            left join busca.agendamento agendamento
            left join agendamento.paciente titular
            left join titular.usuario usuario
            left join agendamento.tipoServico servico
            left join servico.unidadeSaude unidadeServico
            left join agendamento.atendente responsavel
            left join responsavel.unidadeSaude unidadeResponsavel
            where (:id is null or busca.id = :id)
              and (
                  (:gerenciaAvulsas = true and agendamento.id is null)
                  or (:paciente = true and lower(usuario.email) = lower(:email))
                  or (:atendente = true and exists (
                      select vinculo.id from Atendente vinculo
                      where lower(vinculo.usuario.email) = lower(:email)
                        and vinculo.unidadeSaude.cnes = coalesce(unidadeServico.cnes, unidadeResponsavel.cnes)
                  ))
              )
            """)
    List<BuscaAtiva> listarAcessiveis(Long id, String email, boolean paciente,
                                       boolean atendente, boolean gerenciaAvulsas);

    @Modifying
    @Query("""
            delete from BuscaAtiva busca
            where busca.id = :id and not exists (
                select agendamento.id from Agendamento agendamento where agendamento.buscaAtiva.id = busca.id
            )
            """)
    int deletarAvulsa(Long id);
}
