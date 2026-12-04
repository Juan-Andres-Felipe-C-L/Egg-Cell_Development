package com.TheDevelopers.Egg_Cell_Development.lotes.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lombok.Data;

@Entity
@Table(name = "Mortalidad")
@Data
public class Mortalidad {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_lote", nullable = false, length = 40)
    private String idLote;

    @Column(name = "cantidad_aves", nullable = false)
    private Integer cantidadAves;

    @Column(name = "causa", length = 150)
    private String causa;

    @Column(name = "fecha", nullable = false)
    private LocalDate fecha;

    @PrePersist
    public void prePersist() {
        if (fecha == null) {
            fecha = LocalDate.now();
        }
    }
}
