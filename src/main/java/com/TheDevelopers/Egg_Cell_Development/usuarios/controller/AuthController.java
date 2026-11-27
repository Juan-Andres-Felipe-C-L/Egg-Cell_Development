package com.TheDevelopers.Egg_Cell_Development.usuarios.controller;

import com.TheDevelopers.Egg_Cell_Development.lotes.dto.HttpGlobalResponse;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.LoginRequestDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.LoginResponseDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.RegisterRequestDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.UserDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.enums.RoleEnum;
import com.TheDevelopers.Egg_Cell_Development.usuarios.security.RequiresRole;
import com.TheDevelopers.Egg_Cell_Development.usuarios.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5174", "http://127.0.0.1:5174"})
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @GetMapping("/bootstrap/available")
    public ResponseEntity<HttpGlobalResponse<Boolean>> bootstrapAvailable() {
        HttpGlobalResponse<Boolean> response = new HttpGlobalResponse<>();
        response.setMessage("Estado de configuración inicial.");
        response.setData(authService.bootstrapAvailable());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/session")
    @RequiresRole({RoleEnum.ADMINISTRADOR, RoleEnum.PROPIETARIO, RoleEnum.EMPLEADO})
    public ResponseEntity<HttpGlobalResponse<UserDTO>> session(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        UserDTO user = authService.getSessionUser(userId);
        HttpGlobalResponse<UserDTO> response = new HttpGlobalResponse<>();
        response.setMessage(user == null ? "La cuenta de esta sesión ya no existe." : "Sesión válida.");
        response.setData(user);
        return user == null ? error(HttpStatus.UNAUTHORIZED, response.getMessage()) : ResponseEntity.ok(response);
    }

    @PostMapping("/bootstrap")
    public ResponseEntity<HttpGlobalResponse<UserDTO>> bootstrap(@RequestBody RegisterRequestDTO request) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(authService.createFirstAdministrator(request));
        } catch (IllegalStateException exception) {
            return error(HttpStatus.CONFLICT, exception.getMessage());
        } catch (IllegalArgumentException exception) {
            return error(HttpStatus.BAD_REQUEST, exception.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<HttpGlobalResponse<LoginResponseDTO>> login(@RequestBody LoginRequestDTO request) {
        try {
            return ResponseEntity.ok(authService.login(request));
        } catch (IllegalArgumentException exception) {
            return error(HttpStatus.UNAUTHORIZED, exception.getMessage());
        }
    }

    @PostMapping("/users")
    @RequiresRole({RoleEnum.ADMINISTRADOR, RoleEnum.PROPIETARIO})
    public ResponseEntity<HttpGlobalResponse<UserDTO>> register(@RequestBody RegisterRequestDTO request) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
        } catch (IllegalStateException exception) {
            return error(HttpStatus.CONFLICT, exception.getMessage());
        } catch (IllegalArgumentException exception) {
            return error(HttpStatus.BAD_REQUEST, exception.getMessage());
        }
    }

    private <T> ResponseEntity<HttpGlobalResponse<T>> error(HttpStatus status, String message) {
        HttpGlobalResponse<T> response = new HttpGlobalResponse<>();
        response.setMessage(message);
        return ResponseEntity.status(status).body(response);
    }
}
