package com.TheDevelopers.Egg_Cell_Development.lotes.repository;

import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Inventario;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InventarioRepository extends JpaRepository<Inventario, Long> {
    List<Inventario> findByIdLoteOrderByFechaDesc(String idLote);

    List<Inventario> findByIdLoteAndFechaBetweenOrderByFechaDesc(
            String idLote,
            LocalDateTime fechaInicio,
            LocalDateTime fechaFin);
}
