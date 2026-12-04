CREATE DATABASE IF NOT EXISTS egg_cell;
USE egg_cell;

CREATE TABLE IF NOT EXISTS roles (
    id BIGINT NOT NULL PRIMARY KEY,
    name VARCHAR(30) NOT NULL UNIQUE
);

INSERT IGNORE INTO roles (id, name) VALUES
    (1, 'ADMINISTRADOR'),
    (2, 'PROPIETARIO'),
    (3, 'EMPLEADO');

CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    email VARCHAR(160) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol_id BIGINT NOT NULL,
    CONSTRAINT fk_users_roles FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS lotes (
    id_lote VARCHAR(40) NOT NULL PRIMARY KEY,
    raza VARCHAR(80) NOT NULL,
    cantidad_actual INT NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    galpon VARCHAR(80) NOT NULL,
    estado VARCHAR(12) NOT NULL
);

CREATE TABLE IF NOT EXISTS Inventario (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_lote VARCHAR(40) NOT NULL,
    cantidad_B INT NOT NULL DEFAULT 0,
    cantidad_A INT NOT NULL DEFAULT 0,
    cantidad_AA INT NOT NULL DEFAULT 0,
    cantidad_AAA INT NOT NULL DEFAULT 0,
    cantidad_JUMBO INT NOT NULL DEFAULT 0,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_inventario_lote_fecha (id_lote, fecha),
    CONSTRAINT fk_inventario_lote FOREIGN KEY (id_lote) REFERENCES lotes(id_lote)
);

CREATE TABLE IF NOT EXISTS Mortalidad (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_lote VARCHAR(40) NOT NULL,
    cantidad_aves INT NOT NULL,
    causa VARCHAR(150),
    fecha DATE NOT NULL,
    INDEX idx_mortalidad_lote_fecha (id_lote, fecha),
    CONSTRAINT fk_mortalidad_lote FOREIGN KEY (id_lote) REFERENCES lotes(id_lote)
);

CREATE TABLE IF NOT EXISTS Vacuna (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_lote VARCHAR(40) NOT NULL,
    nombre_vacuna VARCHAR(100) NOT NULL,
    dosis_aplicadas INT NOT NULL,
    via_administracion VARCHAR(50),
    fecha_aplicacion DATE NOT NULL,
    INDEX idx_vacuna_lote_fecha (id_lote, fecha_aplicacion),
    CONSTRAINT fk_vacuna_lote FOREIGN KEY (id_lote) REFERENCES lotes(id_lote)
);

INSERT IGNORE INTO users (username, email, password, rol_id) VALUES
    ('eggcellsoft1', 'eggcellsoft1@gmail.com', '$2a$10$Rc1QMrql39bjyHH7eM7ucutSybyRP3sk5z7bWks4adP0YuLT5dvvW', 1);
