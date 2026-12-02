package com.TheDevelopers.Egg_Cell_Development.lotes.service;

import com.TheDevelopers.Egg_Cell_Development.lotes.dto.HttpGlobalResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteDetalleResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.LoteResumenResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.EstadoLote;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Lote;
import com.TheDevelopers.Egg_Cell_Development.lotes.repository.LoteRepository;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LoteService {

    private final LoteRepository loteRepository;

    public List<LoteResumenResponse> listar(String id, String estado, String galpon) {
        String idFiltro = normalizar(id);
        String galponFiltro = normalizar(galpon);
        boolean todosLosEstados = todosLosEstados(estado);
        EstadoLote estadoFiltro = todosLosEstados ? null : EstadoLote.valueOf(estado.trim().toUpperCase(Locale.ROOT));
        List<LoteResumenResponse> respuesta = new ArrayList<>();
        List<Lote> lotes = loteRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
        for (Lote lote : lotes) {
            if (coincideId(lote, idFiltro) == false) continue;
            if (coincideEstado(lote, estadoFiltro) == false) continue;
            if (coincideGalpon(lote, galponFiltro) == false) continue;
            respuesta.add(crearResumen(lote));
        }
        return respuesta;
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
        return response;
    }

    private String normalizar(String valor) {
        if (valor == null) {
            return null;
        }
        if (valor.isBlank()) {
            return null;
        }
        return valor.trim().toLowerCase(Locale.ROOT);
    }

    private boolean todosLosEstados(String estado) {
        if (estado == null) {
            return true;
        }
        if (estado.isBlank()) {
            return true;
        }
        return estado.equalsIgnoreCase("TODOS");
    }

    private boolean coincideId(Lote lote, String filtro) {
        if (filtro == null) {
            return true;
        }
        return lote.getId().toLowerCase(Locale.ROOT).contains(filtro);
    }

    private boolean coincideEstado(Lote lote, EstadoLote filtro) {
        if (filtro == null) {
            return true;
        }
        return lote.getEstado() == filtro;
    }

    private boolean coincideGalpon(Lote lote, String filtro) {
        if (filtro == null) {
            return true;
        }
        return lote.getGalpon().toLowerCase(Locale.ROOT).equals(filtro);
    }
}
