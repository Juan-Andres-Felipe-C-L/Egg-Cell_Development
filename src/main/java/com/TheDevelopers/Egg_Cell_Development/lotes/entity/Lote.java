package com.TheDevelopers.Egg_Cell_Development.lotes.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Entity
@Table(name = "lotes")
@Data
public class Lote {

    @Id
    @Column(name = "id_lote", nullable = false, length = 40)
    private String id;

    @Column(nullable = false, length = 80)
    private String raza;

    @Column(name = "cantidad_actual", nullable = false)
    private Integer cantidadActual;

    @Column(name = "fecha_nacimiento", nullable = false)
    private LocalDate fechaNacimiento;

    @Column(nullable = false, length = 80)
    private String galpon;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private EstadoLote estado;

    @Column(name = "motivo_descarte", length = 100)
    private String motivoDescarte;

    @Column(name = "observaciones_descarte", length = 500)
    private String observacionesDescarte;

    @Column(name = "fecha_descarte")
    private LocalDateTime fechaDescarte;
}
