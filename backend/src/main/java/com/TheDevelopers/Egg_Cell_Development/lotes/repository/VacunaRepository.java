package com.TheDevelopers.Egg_Cell_Development.lotes.repository;

import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Vacuna;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VacunaRepository extends JpaRepository<Vacuna, Long> {
    List<Vacuna> findByIdLoteOrderByFechaAplicacionDesc(String idLote);

    List<Vacuna> findByIdLoteAndFechaAplicacionBetweenOrderByFechaAplicacionDesc(
            String idLote,
            LocalDate fechaInicio,
            LocalDate fechaFin);
}
