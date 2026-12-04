package com.TheDevelopers.Egg_Cell_Development.lotes.service;

import com.TheDevelopers.Egg_Cell_Development.lotes.dto.FichaTecnicaResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.dto.HttpGlobalResponse;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Inventario;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Lote;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Mortalidad;
import com.TheDevelopers.Egg_Cell_Development.lotes.entity.Vacuna;
import com.TheDevelopers.Egg_Cell_Development.lotes.repository.InventarioRepository;
import com.TheDevelopers.Egg_Cell_Development.lotes.repository.LoteRepository;
import com.TheDevelopers.Egg_Cell_Development.lotes.repository.MortalidadRepository;
import com.TheDevelopers.Egg_Cell_Development.lotes.repository.VacunaRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.Period;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class FichaTecnicaService {
    private static final ZoneId ZONA_HORARIA = ZoneId.of("America/Bogota");

    private final LoteRepository loteRepository;
    private final InventarioRepository inventarioRepository;
    private final MortalidadRepository mortalidadRepository;
    private final VacunaRepository vacunaRepository;

    public HttpGlobalResponse<FichaTecnicaResponse> obtenerFichaTecnica(
            String idLote,
            LocalDate fechaInicio,
            LocalDate fechaFin) {
        HttpGlobalResponse<FichaTecnicaResponse> response = new HttpGlobalResponse<>();
        Optional<Lote> encontrado = loteRepository.findById(idLote);
        if (encontrado.isEmpty()) {
            response.setMessage("Lote no encontrado");
            return response;
        }

        Lote lote = encontrado.get();
        LocalDate hoy = LocalDate.now(ZONA_HORARIA);
        LocalDate inicio = fechaInicio == null ? lote.getFechaNacimiento() : fechaInicio;
        LocalDate fin = fechaFin == null ? hoy : fechaFin;
        if (inicio.isAfter(fin)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La fecha de inicio no puede ser posterior a la fecha de fin.");
        }

        List<Inventario> produccionCompleta = inventarioRepository.findByIdLoteOrderByFechaDesc(idLote);
        List<Mortalidad> mortalidadCompleta = mortalidadRepository.findByIdLoteOrderByFechaDesc(idLote);
        List<Vacuna> vacunasCompletas = vacunaRepository.findByIdLoteOrderByFechaAplicacionDesc(idLote);
        List<Inventario> produccionPeriodo = inventarioRepository.findByIdLoteAndFechaBetweenOrderByFechaDesc(
                idLote,
                inicio.atStartOfDay(),
                fin.atTime(LocalTime.MAX));
        List<Mortalidad> mortalidadPeriodo = mortalidadRepository.findByIdLoteAndFechaBetweenOrderByFechaDesc(
                idLote,
                inicio,
                fin);
        List<Vacuna> vacunasPeriodo = vacunaRepository.findByIdLoteAndFechaAplicacionBetweenOrderByFechaAplicacionDesc(
                idLote,
                inicio,
                fin);

        FichaTecnicaResponse ficha = construirFicha(
                lote,
                inicio,
                fin,
                produccionCompleta,
                mortalidadCompleta,
                vacunasCompletas,
                produccionPeriodo,
                mortalidadPeriodo,
                vacunasPeriodo,
                hoy);
        response.setMessage("Ficha técnica consultada correctamente");
        response.setData(ficha);
        return response;
    }

    private FichaTecnicaResponse construirFicha(
            Lote lote,
            LocalDate inicio,
            LocalDate fin,
            List<Inventario> produccionCompleta,
            List<Mortalidad> mortalidadCompleta,
            List<Vacuna> vacunasCompletas,
            List<Inventario> produccionPeriodo,
            List<Mortalidad> mortalidadPeriodo,
            List<Vacuna> vacunasPeriodo,
            LocalDate hoy) {
        FichaTecnicaResponse ficha = new FichaTecnicaResponse();
        ficha.setPeriodoInicio(inicio);
        ficha.setPeriodoFin(fin);

        FichaTecnicaResponse.LoteFicha loteFicha = new FichaTecnicaResponse.LoteFicha();
        loteFicha.setId(lote.getId());
        loteFicha.setRaza(lote.getRaza());
        loteFicha.setCantidadActual(lote.getCantidadActual());
        loteFicha.setEstado(lote.getEstado().name());
        loteFicha.setGalpon(lote.getGalpon());
        loteFicha.setFechaNacimiento(lote.getFechaNacimiento());
        loteFicha.setEdadMeses(Period.between(lote.getFechaNacimiento(), hoy).toTotalMonths() > Integer.MAX_VALUE
                ? Integer.MAX_VALUE
                : Math.toIntExact(Period.between(lote.getFechaNacimiento(), hoy).toTotalMonths()));
        ficha.setLote(loteFicha);

        int produccionTotal = produccionCompleta.stream().mapToInt(this::totalHuevos).sum();
        int mortalidadTotal = mortalidadCompleta.stream().mapToInt(Mortalidad::getCantidadAves).sum();
        int avesInicialesEstimadas = Math.max(0, lote.getCantidadActual()) + mortalidadTotal;
        double porcentajeMortalidad = avesInicialesEstimadas == 0
                ? 0.0
                : Math.round(mortalidadTotal * 10000.0 / avesInicialesEstimadas) / 100.0;
        FichaTecnicaResponse.Resumen resumen = new FichaTecnicaResponse.Resumen();
        resumen.setTotalProduccion(produccionTotal);
        resumen.setTotalMortalidad(mortalidadTotal);
        resumen.setPorcentajeMortalidad(porcentajeMortalidad);
        resumen.setTotalAplicacionesVacunas(vacunasCompletas.size());
        resumen.setTotalDosisVacunas(vacunasCompletas.stream().mapToInt(Vacuna::getDosisAplicadas).sum());
        ficha.setResumen(resumen);
        ficha.setHistorialProduccion(produccionPeriodo.stream().map(this::mapearProduccion).toList());
        ficha.setHistorialMortalidad(mortalidadPeriodo.stream().map(this::mapearMortalidad).toList());
        ficha.setHistorialVacunas(vacunasPeriodo.stream().map(this::mapearVacuna).toList());
        return ficha;
    }

    private int totalHuevos(Inventario registro) {
        return registro.getCantidadB()
                + registro.getCantidadA()
                + registro.getCantidadAA()
                + registro.getCantidadAAA()
                + registro.getCantidadJumbo();
    }

    private FichaTecnicaResponse.Produccion mapearProduccion(Inventario registro) {
        FichaTecnicaResponse.Produccion resultado = new FichaTecnicaResponse.Produccion();
        resultado.setFecha(registro.getFecha());
        resultado.setCantidadB(registro.getCantidadB());
        resultado.setCantidadA(registro.getCantidadA());
        resultado.setCantidadAA(registro.getCantidadAA());
        resultado.setCantidadAAA(registro.getCantidadAAA());
        resultado.setCantidadJumbo(registro.getCantidadJumbo());
        resultado.setTotal(totalHuevos(registro));
        return resultado;
    }

    private FichaTecnicaResponse.Mortalidad mapearMortalidad(Mortalidad registro) {
        FichaTecnicaResponse.Mortalidad resultado = new FichaTecnicaResponse.Mortalidad();
        resultado.setFecha(registro.getFecha());
        resultado.setCantidadAves(registro.getCantidadAves());
        resultado.setCausa(registro.getCausa());
        return resultado;
    }

    private FichaTecnicaResponse.Vacuna mapearVacuna(Vacuna registro) {
        FichaTecnicaResponse.Vacuna resultado = new FichaTecnicaResponse.Vacuna();
        resultado.setFechaAplicacion(registro.getFechaAplicacion());
        resultado.setNombreVacuna(registro.getNombreVacuna());
        resultado.setDosisAplicadas(registro.getDosisAplicadas());
        resultado.setViaAdministracion(registro.getViaAdministracion());
        return resultado;
    }
}
