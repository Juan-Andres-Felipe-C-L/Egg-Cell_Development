package com.TheDevelopers.Egg_Cell_Development.lotes.repository;

import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Mortalidad;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MortalidadRepository extends JpaRepository<Mortalidad, Long> {
    List<Mortalidad> findByIdLoteOrderByFechaDesc(String idLote);

    List<Mortalidad> findByIdLoteAndFechaBetweenOrderByFechaDesc(
            String idLote,
            LocalDate fechaInicio,
            LocalDate fechaFin);
}
