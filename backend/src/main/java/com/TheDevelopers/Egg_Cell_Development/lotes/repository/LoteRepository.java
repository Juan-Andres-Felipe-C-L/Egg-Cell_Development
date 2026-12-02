package com.TheDevelopers.Egg_Cell_Development.lotes.repository;

import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Lote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LoteRepository extends JpaRepository<Lote, String> {
}
