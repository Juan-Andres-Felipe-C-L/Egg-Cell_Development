USE egg_cell;

CREATE TABLE IF NOT EXISTS roles (
    id BIGINT NOT NULL PRIMARY KEY,
    name VARCHAR(30) NOT NULL UNIQUE
);

INSERT IGNORE INTO roles (id, name) VALUES
    (1, 'ADMINISTRADOR'),
    (2, 'PROPIETARIO'),
    (3, 'EMPLEADO');

ALTER TABLE users
    ADD COLUMN username VARCHAR(80) NULL,
    ADD COLUMN password VARCHAR(255) NULL,
    ADD COLUMN rol_id BIGINT NULL;

ALTER TABLE users
    MODIFY username VARCHAR(80) NOT NULL,
    MODIFY password VARCHAR(255) NOT NULL,
    MODIFY rol_id BIGINT NOT NULL;

CREATE UNIQUE INDEX uk_users_username ON users (username);
CREATE UNIQUE INDEX uk_users_email ON users (email);

ALTER TABLE users
    ADD CONSTRAINT fk_users_roles FOREIGN KEY (rol_id) REFERENCES roles(id);
