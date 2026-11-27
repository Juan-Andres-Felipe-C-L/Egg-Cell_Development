USE egg_cell;

ALTER TABLE lotes
    ADD COLUMN motivo_descarte VARCHAR(100) NULL,
    ADD COLUMN observaciones_descarte VARCHAR(500) NULL,
    ADD COLUMN fecha_descarte DATETIME NULL;
