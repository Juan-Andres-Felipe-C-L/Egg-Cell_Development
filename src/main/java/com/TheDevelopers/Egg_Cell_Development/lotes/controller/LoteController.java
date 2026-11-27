package com.TheDevelopers.Egg_Cell_Development.lotes.controller;

import com.TheDevelopers.Egg_Cell_Development.lotes.dto.HttpGlobalResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.DescartarLoteRequest;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteDetalleResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteResumenResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.service.LoteService;
import com.TheDevelopers.Egg_Cell_Development.usuarios.enums.RoleEnum;
import com.TheDevelopers.Egg_Cell_Development.usuarios.security.RequiresRole;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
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

    @PatchMapping("/{id}/descarte")
    @RequiresRole({RoleEnum.ADMINISTRADOR, RoleEnum.PROPIETARIO})
    public HttpGlobalResponse<LoteDetalleResponse> descartar(
            @PathVariable String id,
            @RequestBody DescartarLoteRequest request) {
        return loteService.descartar(id, request);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<HttpGlobalResponse<Void>> manejarError(ResponseStatusException exception) {
        HttpGlobalResponse<Void> response = new HttpGlobalResponse<>();
        response.setMessage(exception.getReason());
        return ResponseEntity.status(exception.getStatusCode()).body(response);
    }

    private void validarEstado(String estado) {
        if (estado == null || estado.isBlank() || estado.equalsIgnoreCase("TODOS")) return;
        try {
            com.TheDevelopers.Egg_Cell_Development.lotes.entity.EstadoLote.valueOf(estado.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El estado debe ser ACTIVO, INACTIVO o TODOS.");
        }
    }
}
