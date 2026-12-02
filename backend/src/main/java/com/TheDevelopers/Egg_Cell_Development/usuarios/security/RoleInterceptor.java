package com.TheDevelopers.Egg_Cell_Development.usuarios.security;

import com.TheDevelopers.Egg_Cell_Development.usuarios.enums.RoleEnum;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Arrays;
import java.util.Objects;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class RoleInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws IOException {
        if (handler instanceof HandlerMethod == false) {
            return true;
        }
        HandlerMethod method = (HandlerMethod) handler;

        RequiresRole requiredRole = method.getMethodAnnotation(RequiresRole.class);
        if (requiredRole == null) {
            return true;
        }

        Object roleAttribute = request.getAttribute("rolId");
        if (roleAttribute instanceof Long == false) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "Inicia sesión para consultar esta información.");
            return false;
        }
        Long roleId = (Long) roleAttribute;

        boolean allowed = Arrays.stream(requiredRole.value())
                .map(RoleEnum::getId)
                .anyMatch(id -> Objects.equals(id, roleId));
        if (allowed == false) {
            writeError(response, HttpServletResponse.SC_FORBIDDEN, "No tienes permiso para consultar esta información.");
            return false;
        }
        return true;
    }

    private void writeError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"message\":\"" + message + "\"}");
    }
}
