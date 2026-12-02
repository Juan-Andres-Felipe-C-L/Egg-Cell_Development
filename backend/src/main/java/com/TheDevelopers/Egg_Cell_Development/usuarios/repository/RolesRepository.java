package com.TheDevelopers.Egg_Cell_Development.usuarios.repository;

import com.TheDevelopers.Egg_Cell_Development.usuarios.entity.Roles;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RolesRepository extends JpaRepository<Roles, Long> {
}
