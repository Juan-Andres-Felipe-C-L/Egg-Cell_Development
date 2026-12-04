package com.TheDevelopers.Egg_Cell_Development.lotes.controller;

import com.TheDevelopers.Egg_Cell_Development.lotes.dto.HttpGlobalResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.FichaTecnicaResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteDetalleResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteResumenResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.service.FichaTecnicaService;
import com.TheDevelopers.Egg_Cell_Development.lotes.service.LoteService;
import com.TheDevelopers.Egg_Cell_Development.usuarios.enums.RoleEnum;
import com.TheDevelopers.Egg_Cell_Development.usuarios.security.RequiresRole;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/lotes")
@CrossOrigin(origins = "http://localhost:5174")
@RequiredArgsConstructor
public class LoteController {

    private final LoteService loteService;
    private final FichaTecnicaService fichaTecnicaService;

    @GetMapping
    @RequiresRole({RoleEnum.ADMINISTRADOR, RoleEnum.PROPIETARIO, RoleEnum.EMPLEADO})
    public List<LoteResumenResponse> listar(
            @RequestParam(required = false) String id,
            @RequestParam(required = false) String galpon,
            @RequestParam(required = false, defaultValue = "TODOS") String estado) {
        validarEstado(estado);
        return loteService.listar(id, estado, galpon);
    }

    @GetMapping("/{id}")
    @RequiresRole({RoleEnum.ADMINISTRADOR, RoleEnum.PROPIETARIO, RoleEnum.EMPLEADO})
    public HttpGlobalResponse<LoteDetalleResponse> detalle(@PathVariable String id) {
        return loteService.detalle(id);
    }

    @GetMapping("/{id}/ficha-tecnica")
    @RequiresRole({RoleEnum.ADMINISTRADOR, RoleEnum.PROPIETARIO, RoleEnum.EMPLEADO})
    public HttpGlobalResponse<FichaTecnicaResponse> fichaTecnica(
            @PathVariable String id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) {
        return fichaTecnicaService.obtenerFichaTecnica(id, fechaInicio, fechaFin);
    }

    private void validarEstado(String estado) {
        if (estado == null) return;
        if (estado.isBlank()) return;
        if (estado.equalsIgnoreCase("TODOS")) return;
        try {
            com.TheDevelopers.Egg_Cell_Development.lotes.entity.EstadoLote.valueOf(estado.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El estado debe ser ACTIVO, INACTIVO o TODOS.");
        }
    }
}
