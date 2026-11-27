package com.TheDevelopers.Egg_Cell_Development.usuarios.filter;

import com.TheDevelopers.Egg_Cell_Development.usuarios.service.JwtService;
import com.TheDevelopers.Egg_Cell_Development.usuarios.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.web.filter.OncePerRequestFilter;

@RequiredArgsConstructor
public class JwtValidationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return "OPTIONS".equalsIgnoreCase(request.getMethod())
                || "/api/auth/bootstrap/available".equals(path)
                || "/api/auth/bootstrap".equals(path)
                || "/api/auth/login".equals(path);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        addCorsHeaders(request, response);

        String authorization = request.getHeader("Authorization");
        if (authorization == null || !authorization.startsWith("Bearer ") || authorization.length() <= 7) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "Inicia sesión para continuar.");
            return;
        }

        String token = authorization.substring(7).trim();
        Long userId;
        Long roleId;
        String username;
        try {
            if (!jwtService.isTokenValid(token)) {
                writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "La sesión venció o no es válida. Inicia sesión nuevamente.");
                return;
            }

            userId = jwtService.extractUserId(token);
            roleId = jwtService.extractRoleId(token);
            username = jwtService.extractUsername(token);
            if (userId == null || roleId == null) {
                writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "La sesión no contiene los datos requeridos.");
                return;
            }
            if (!userRepository.existsById(userId)) {
                writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "La cuenta ya no existe. Inicia sesión nuevamente.");
                return;
            }
        } catch (Exception exception) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "La sesión no es válida. Inicia sesión nuevamente.");
            return;
        }

        request.setAttribute("username", username);
        request.setAttribute("userId", userId);
        request.setAttribute("rolId", roleId);
        filterChain.doFilter(request, response);
    }

    private void addCorsHeaders(HttpServletRequest request, HttpServletResponse response) {
        String origin = request.getHeader("Origin");
        if ("http://localhost:5174".equals(origin) || "http://127.0.0.1:5174".equals(origin)) {
            response.setHeader("Access-Control-Allow-Origin", origin);
            response.setHeader("Vary", "Origin");
            response.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS");
            response.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
        }
    }

    private void writeError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"message\":\"" + message + "\"}");
    }
}
