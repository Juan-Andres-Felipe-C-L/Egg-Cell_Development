package com.TheDevelopers.Egg_Cell_Development.usuarios.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "roles")
@Data
public class Roles {

    @Id
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String name;
}
