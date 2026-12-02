package com.TheDevelopers.Egg_Cell_Development.usuarios.enums;

public enum RoleEnum {
    ADMINISTRADOR(1L),
    PROPIETARIO(2L),
    EMPLEADO(3L);

    private final Long id;

    RoleEnum(Long id) {
        this.id = id;
    }

    public Long getId() {
        return id;
    }
}
