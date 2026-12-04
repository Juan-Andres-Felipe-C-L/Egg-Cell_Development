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
@Table(name = "Vacuna")
@Data
public class Vacuna {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_lote", nullable = false, length = 40)
    private String idLote;

    @Column(name = "nombre_vacuna", nullable = false, length = 100)
    private String nombreVacuna;

    @Column(name = "dosis_aplicadas", nullable = false)
    private Integer dosisAplicadas;

    @Column(name = "via_administracion", length = 50)
    private String viaAdministracion;

    @Column(name = "fecha_aplicacion", nullable = false)
    private LocalDate fechaAplicacion;

    @PrePersist
    public void prePersist() {
        if (fechaAplicacion == null) {
            fechaAplicacion = LocalDate.now();
        }
    }
}
