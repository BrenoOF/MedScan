package com.medscan.backend.Repository.JPA;

import com.medscan.backend.Model.Agendamento;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    List<Agendamento> findAllByPacienteId(Long pacienteId, Sort sort);

    @Query("""
            select a from Agendamento a
            left join a.tipoServico servico
            left join servico.unidadeSaude unidadeServico
            left join a.atendente atendente
            left join atendente.unidadeSaude unidadeAtendente
            where coalesce(unidadeServico.cnes, unidadeAtendente.cnes) in :unidades
            order by a.diaAgendamento desc, a.horaAgendamento desc, a.id desc
            """)
    List<Agendamento> listarPorUnidades(@Param("unidades") Collection<Long> unidades);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Agendamento a where a.id = :id")
    Optional<Agendamento> buscarParaAtualizar(@Param("id") Long id);
}
