# DEEP SPACE 404 — AURORA v1.2.0 Expanse RC
Simulador espacial local-first. 72 sistemas en Expanse o 24 en Clásico, cinco tripulantes, siete estaciones de mando y tres líneas narrativas. 
[Jugar en GitHub Pages](https://ivan7800.github.io/DEEP-SPACE-404/).

## Novedades v1.2.0
- Nueva expedición Expanse por defecto: 72 sistemas, siete regiones conectadas y 20 hitos con identidad propia. Los mundos secundarios varían por semilla; los corredores se diseñan manualmente.
- Selector accesible de destino, trazado de ruta óptima y salto del primer tramo, sin piloto automático.
- Siete puertos de suministro de uso único por partida: 5 repuestos por 20 FTL, 18 oxígeno y 18 raciones, antes del consumo diario.
- Siete ilustraciones vectoriales originales de las estaciones, planetas por bioma y ambiente sonoro sintetizado por estación (opt-in).
- Las partidas antiguas de 24 sistemas conservan su universo. Las nuevas pueden elegir Clásico o Expanse. Exportaciones Expanse requieren v1.2.0 o posterior; se mantiene el esquema 5 ampliando el tamaño admitido.
- No es una campaña completa de siete capítulos ni una simulación 3D; el objetivo clásico se conserva. El balance humano de Expanse y la PWA offline requieren validación adicional.

## Novedades v1.1.0
- Cartografía táctica de expediciones: selecciona un enclave y una de tres rutas con costes, riesgo y recompensas distintos.
- Siete encuentros contextuales según bioma, dilemas y consecuencias diferenciados para Jardín y Umbral.
- Cinco epílogos de victoria derivados de las resoluciones narrativas (incluido el atlas incompleto). El objetivo clásico sigue siendo 8 descubrimientos y 95 datos.
- Reparación directa desde ingeniería, corrección de indicadores de pistas y costes del enclave seleccionado.
- Se mantiene el esquema 5 de guardado y el bundle clásico. No se añade ninguna dependencia de ejecución.
- RC incremental, no 2.0: quedaban pendientes la expansión galáctica, exploración con movimiento libre, arte original, sonido ambiental, combate, comercio y campaña extensa.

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
