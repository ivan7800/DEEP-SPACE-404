# DEEP SPACE 404 — AURORA v1.1.0 Frontier RC
Simulador espacial local-first. 24 sistemas, cinco tripulantes, siete estaciones de mando y tres líneas narrativas. 
[Jugar en GitHub Pages](https://ivan7800.github.io/DEEP-SPACE-404/).

## Novedades v1.1.0
- Cartografía táctica de expediciones: selecciona un enclave y una de tres rutas con costes, riesgo y recompensas distintos.
- Siete encuentros contextuales según bioma, dilemas y consecuencias diferenciados para Jardín y Umbral.
- Cinco epílogos de victoria derivados de las resoluciones narrativas (incluido el atlas incompleto). El objetivo clásico sigue siendo 8 descubrimientos y 95 datos.
- Reparación directa desde ingeniería, corrección de indicadores de pistas y costes del enclave seleccionado.
- Se mantiene el esquema 5 de guardado y el bundle clásico. No se añade ninguna dependencia de ejecución.
- RC incremental, no 2.0: quedan pendientes la expansión galáctica, exploración con movimiento libre, arte original, sonido ambiental, combate, comercio y campaña extensa.

## Ejecutar y verificar
Abre index.html o ejecuta `python -m http.server 8000`. Para PWA usa HTTP/HTTPS.
```sh
node tests/build-bundle.mjs --check
node --test tests/*.test.mjs
python -m pip install playwright
python -m playwright install chromium
# Con el servidor ejecutándose en otra terminal:
python tests/browser-e2e.py
```
Exporta la partida JSON antes de actualizar. El almacenamiento es local, sin cuentas ni telemetría. Las pruebas de motor no sustituyen una campaña humana completa. No declarar estable hasta validar navegador, offline y equilibrio.
