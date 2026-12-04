# Egg-Cell

## Primera instalación

1. Abre MySQL Workbench y ejecuta `backend/src/main/resources/egg_cell.sql`.
2. En una terminal, entra a `backend` y ejecuta `.\run-local.ps1`.
3. En otra terminal, entra a `frontend`. Ejecuta `npm install` la primera vez y luego `npm run dev`.
4. Abre `http://localhost:5174/login`.

La cuenta inicial usa el correo `eggcellsoft1@gmail.com`. La contraseña es la entregada por el responsable del proyecto.

Si la base de datos ya existía antes de HU-09, vuelve a ejecutar el mismo script para crear las tablas de producción, mortalidad y vacunas. Las tablas y los lotes existentes se conservan.

## Lotes

La pantalla de lotes consulta la base de datos. Los demás prototipos muestran datos de ejemplo.

## HU-09: ficha técnica del lote

La ficha detallada está disponible en `/prototipo-detalle-lote` y desde el botón de ficha de cada lote. El prototipo muestra registros de ejemplo cuando `VITE_LOTES_DEMO` está activo. Para consultar el backend, configura `VITE_LOTES_DEMO=false` y `VITE_API_BASE_URL=http://localhost:1234` en `frontend/.env.local`.

La API entrega la ficha en `GET /api/lotes/{id}/ficha-tecnica` y admite `fechaInicio` y `fechaFin` en formato `AAAA-MM-DD`. El filtro modifica los historiales; las métricas de resumen muestran los acumulados del lote a la fecha. La descarga se genera en CSV compatible con Excel.
