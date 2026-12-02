package com.TheDevelopers.Egg_Cell_Development.lotes.dto;

import com.TheDevelopers.Egg_Cell_Development.lotes.entity.EstadoLote;
import lombok.Data;

@Data
public class LoteResumenResponse {
    private String id;
    private String raza;
    private Integer cantidadActual;
    private EstadoLote estado;
    private String galpon;
}
