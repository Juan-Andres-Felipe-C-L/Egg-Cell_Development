package com.TheDevelopers.Egg_Cell_Development.usuarios.dto;

import lombok.Data;

@Data
public class LoginResponseDTO {
    private String jwt;
    private UserDTO user;
}
