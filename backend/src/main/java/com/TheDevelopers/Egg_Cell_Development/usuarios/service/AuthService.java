package com.TheDevelopers.Egg_Cell_Development.usuarios.service;

import com.TheDevelopers.Egg_Cell_Development.lotes.dto.HttpGlobalResponse;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.LoginRequestDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.LoginResponseDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.RegisterRequestDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.dto.UserDTO;
import com.TheDevelopers.Egg_Cell_Development.usuarios.entity.Roles;
import com.TheDevelopers.Egg_Cell_Development.usuarios.entity.Users;
import com.TheDevelopers.Egg_Cell_Development.usuarios.repository.RolesRepository;
import com.TheDevelopers.Egg_Cell_Development.usuarios.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RolesRepository rolesRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public HttpGlobalResponse<UserDTO> register(RegisterRequestDTO request) {
        if (request.getRolId() == null) {
            throw new IllegalArgumentException("Seleccione un rol válido.");
        }
        return createUser(request, request.getRolId());
    }

    @Transactional(readOnly = true)
    public HttpGlobalResponse<LoginResponseDTO> login(LoginRequestDTO request) {
        String userValue = request == null ? null : clean(request.getUser());
        String password = request == null ? null : request.getPassword();
        if (userValue == null) {
            throw new IllegalArgumentException("Ingrese su usuario y contraseña.");
        }
        if (password == null) {
            throw new IllegalArgumentException("Ingrese su usuario y contraseña.");
        }
        if (password.isBlank()) {
            throw new IllegalArgumentException("Ingrese su usuario y contraseña.");
        }

        String normalizedUser = userValue.toLowerCase();
        Users user = userRepository.findByUsername(normalizedUser).orElse(null);
        if (user == null) {
            user = userRepository.findByEmail(normalizedUser).orElse(null);
        }
        if (user == null) {
            throw new IllegalArgumentException("Usuario o contraseña incorrectos.");
        }
        if (passwordEncoder.matches(password, user.getPassword()) == false) {
            throw new IllegalArgumentException("Usuario o contraseña incorrectos.");
        }

        LoginResponseDTO login = new LoginResponseDTO();
        login.setJwt(jwtService.generateToken(user.getId(), user.getUsername(), user.getRoles().getId()));
        login.setUser(toUserDTO(user));

        HttpGlobalResponse<LoginResponseDTO> response = new HttpGlobalResponse<>();
        response.setMessage("Inicio de sesión exitoso.");
        response.setData(login);
        return response;
    }

    @Transactional(readOnly = true)
    public UserDTO getSessionUser(Long userId) {
        return userRepository.findById(userId).map(this::toUserDTO).orElse(null);
    }

    private HttpGlobalResponse<UserDTO> createUser(RegisterRequestDTO request, Long roleId) {
        if (request == null) {
            throw new IllegalArgumentException("Complete los datos de la cuenta.");
        }

        String username = clean(request.getUsername());
        String email = clean(request.getEmail());
        String password = request.getPassword();
        if (username == null) {
            throw new IllegalArgumentException("Ingrese usuario, correo y una contraseña de al menos 8 caracteres.");
        }
        if (email == null) {
            throw new IllegalArgumentException("Ingrese usuario, correo y una contraseña de al menos 8 caracteres.");
        }
        if (password == null) {
            throw new IllegalArgumentException("Ingrese usuario, correo y una contraseña de al menos 8 caracteres.");
        }
        if (password.length() < 8) {
            throw new IllegalArgumentException("Ingrese usuario, correo y una contraseña de al menos 8 caracteres.");
        }

        username = username.toLowerCase();
        email = email.toLowerCase();
        if (userRepository.existsByUsername(username)) {
            throw new IllegalStateException("El nombre de usuario ya está en uso.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalStateException("El correo ya está registrado.");
        }

        Roles role = rolesRepository.findById(roleId)
                .orElseThrow(() -> new IllegalArgumentException("El rol seleccionado no existe."));

        Users user = new Users();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRoles(role);
        userRepository.save(user);

        HttpGlobalResponse<UserDTO> response = new HttpGlobalResponse<>();
        response.setMessage("Usuario registrado correctamente.");
        response.setData(toUserDTO(user));
        return response;
    }

    private UserDTO toUserDTO(Users user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setRol(user.getRoles().getName());
        return dto;
    }

    private String clean(String value) {
        if (value == null) {
            return null;
        }
        if (value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
