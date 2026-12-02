package com.TheDevelopers.Egg_Cell_Development.lotes.dto;

import com.TheDevelopers.Egg_Cell_Development.lotes.entity.EstadoLote;
import java.time.LocalDate;
import lombok.Data;

@Data
public class LoteDetalleResponse {
    private String id;
    private String raza;
    private Integer cantidadActual;
    private EstadoLote estado;
    private String galpon;
    private LocalDate fechaNacimiento;
    private Integer edadMeses;
}
