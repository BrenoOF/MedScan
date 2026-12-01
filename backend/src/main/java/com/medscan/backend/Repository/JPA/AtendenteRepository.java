package com.medscan.backend.Repository.JPA;

import com.medscan.backend.Model.Atendente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AtendenteRepository extends JpaRepository<Atendente, Long> {

    List<Atendente> findAllByUsuarioEmailEqualsIgnoreCase(String email);

    Optional<Atendente> findFirstByUsuarioEmailEqualsIgnoreCaseAndUnidadeSaudeCnesOrderById(
            String email, Long cnes);
}
