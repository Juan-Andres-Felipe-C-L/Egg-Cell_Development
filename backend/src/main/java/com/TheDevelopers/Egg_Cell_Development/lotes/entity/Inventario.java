package com.TheDevelopers.Egg_Cell_Development.lotes.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Data;

@Entity
@Table(name = "Inventario")
@Data
public class Inventario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_lote", nullable = false, length = 40)
    private String idLote;

    @Column(name = "cantidad_B", nullable = false)
    private Integer cantidadB;

    @Column(name = "cantidad_A", nullable = false)
    private Integer cantidadA;

    @Column(name = "cantidad_AA", nullable = false)
    private Integer cantidadAA;

    @Column(name = "cantidad_AAA", nullable = false)
    private Integer cantidadAAA;

    @Column(name = "cantidad_JUMBO", nullable = false)
    private Integer cantidadJumbo;

    @Column(name = "fecha", nullable = false)
    private LocalDateTime fecha;

    @PrePersist
    public void prePersist() {
        if (fecha == null) {
            fecha = LocalDateTime.now();
        }
    }
}
