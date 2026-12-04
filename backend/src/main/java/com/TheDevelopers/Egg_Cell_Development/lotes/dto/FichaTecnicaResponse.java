package com.TheDevelopers.Egg_Cell_Development.lotes.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.Data;

@Data
public class FichaTecnicaResponse {
    private LoteFicha lote;
    private LocalDate periodoInicio;
    private LocalDate periodoFin;
    private Resumen resumen;
    private List<Produccion> historialProduccion;
    private List<Mortalidad> historialMortalidad;
    private List<Vacuna> historialVacunas;

    @Data
    public static class LoteFicha {
        private String id;
        private String raza;
        private Integer cantidadActual;
        private String estado;
        private String galpon;
        private LocalDate fechaNacimiento;
        private Integer edadMeses;
    }

    @Data
    public static class Resumen {
        private Integer totalProduccion;
        private Integer totalMortalidad;
        private Double porcentajeMortalidad;
        private Integer totalAplicacionesVacunas;
        private Integer totalDosisVacunas;
    }

    @Data
    public static class Produccion {
        private LocalDateTime fecha;
        private Integer cantidadB;
        private Integer cantidadA;
        private Integer cantidadAA;
        private Integer cantidadAAA;
        private Integer cantidadJumbo;
        private Integer total;
    }

    @Data
    public static class Mortalidad {
        private LocalDate fecha;
        private Integer cantidadAves;
        private String causa;
    }

    @Data
    public static class Vacuna {
        private LocalDate fechaAplicacion;
        private String nombreVacuna;
        private Integer dosisAplicadas;
        private String viaAdministracion;
    }
}
