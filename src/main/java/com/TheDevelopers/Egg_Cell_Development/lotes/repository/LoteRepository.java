package com.TheDevelopers.Egg_Cell_Development.lotes.repository;

import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Lote;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface LoteRepository extends JpaRepository<Lote, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select lote from Lote lote where lote.id = :id")
    Optional<Lote> findByIdForUpdate(@Param("id") String id);
}
