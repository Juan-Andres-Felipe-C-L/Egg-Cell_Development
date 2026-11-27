package com.TheDevelopers.Egg_Cell_Development.lotes.service;

import com.TheDevelopers.Egg_Cell_Development.lotes.dto.HttpGlobalResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.DescartarLoteRequest;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteDetalleResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteResumenResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.EstadoLote;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Lote;
import com.TheDevelopers.Egg_Cell_Development.lotes.repository.LoteRepository;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class LoteService {

    private final LoteRepository loteRepository;

    public List<LoteResumenResponse> listar(String id, String estado, String galpon) {
        String idFiltro = normalizar(id);
        String galponFiltro = normalizar(galpon);
        boolean todosLosEstados = estado == null || estado.isBlank() || estado.equalsIgnoreCase("TODOS");
        EstadoLote estadoFiltro = todosLosEstados ? null : EstadoLote.valueOf(estado.trim().toUpperCase(Locale.ROOT));

        return loteRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .filter(lote -> idFiltro == null || lote.getId().toLowerCase(Locale.ROOT).contains(idFiltro))
                .filter(lote -> estadoFiltro == null || lote.getEstado() == estadoFiltro)
                .filter(lote -> galponFiltro == null || lote.getGalpon().toLowerCase(Locale.ROOT).equals(galponFiltro))
                .map(this::crearResumen)
                .toList();
    }

    public HttpGlobalResponse<LoteDetalleResponse> detalle(String id) {
        HttpGlobalResponse<LoteDetalleResponse> response = new HttpGlobalResponse<>();
        Optional<Lote> loteEncontrado = loteRepository.findById(id);
        if (loteEncontrado.isEmpty()) {
            response.setMessage("Lote no encontrado");
            return response;
        }

        response.setMessage("Lote encontrado");
        response.setData(crearDetalle(loteEncontrado.get()));
        return response;
    }

    @Transactional
    public HttpGlobalResponse<LoteDetalleResponse> descartar(String id, DescartarLoteRequest request) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indica el motivo del descarte.");
        }

        String motivo = normalizarTexto(request.getMotivo());
        String observaciones = normalizarTexto(request.getObservaciones());
        if (motivo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El motivo del descarte es obligatorio.");
        }
        if (motivo.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El motivo no puede superar 100 caracteres.");
        }
        if (observaciones != null && observaciones.length() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Las observaciones no pueden superar 500 caracteres.");
        }

        Lote lote = loteRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El lote seleccionado no existe."));
        if (lote.getEstado() == EstadoLote.INACTIVO) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El lote ya se encuentra inactivo.");
        }

        lote.setEstado(EstadoLote.INACTIVO);
        lote.setMotivoDescarte(motivo);
        lote.setObservacionesDescarte(observaciones);
        lote.setFechaDescarte(java.time.LocalDateTime.now(ZoneId.of("America/Bogota")));
        loteRepository.save(lote);

        HttpGlobalResponse<LoteDetalleResponse> response = new HttpGlobalResponse<>();
        response.setMessage("El ciclo del lote se descartó correctamente.");
        response.setData(crearDetalle(lote));
        return response;
    }

    private LoteResumenResponse crearResumen(Lote lote) {
        LoteResumenResponse response = new LoteResumenResponse();
        response.setId(lote.getId());
        response.setRaza(lote.getRaza());
        response.setCantidadActual(lote.getCantidadActual());
        response.setEstado(lote.getEstado());
        response.setGalpon(lote.getGalpon());
        return response;
    }

    private LoteDetalleResponse crearDetalle(Lote lote) {
        LoteDetalleResponse response = new LoteDetalleResponse();
        response.setId(lote.getId());
        response.setRaza(lote.getRaza());
        response.setCantidadActual(lote.getCantidadActual());
        response.setEstado(lote.getEstado());
        response.setGalpon(lote.getGalpon());
        response.setFechaNacimiento(lote.getFechaNacimiento());
        LocalDate hoy = LocalDate.now(ZoneId.of("America/Bogota"));
        response.setEdadMeses(Math.toIntExact(Period.between(lote.getFechaNacimiento(), hoy).toTotalMonths()));
        response.setMotivoDescarte(lote.getMotivoDescarte());
        response.setObservacionesDescarte(lote.getObservacionesDescarte());
        response.setFechaDescarte(lote.getFechaDescarte());
        return response;
    }

    private String normalizar(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizarTexto(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }
}
