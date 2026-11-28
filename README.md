# DEEP SPACE 404 — BLACK HORIZON v2.5.0 RC
Simulador espacial local-first. 72 sistemas en Expanse o 24 en Clásico, cinco tripulantes, siete estaciones de mando y tres líneas narrativas. 
[Jugar en GitHub Pages](https://ivan7800.github.io/DEEP-SPACE-404/).

## Novedades v1.7.1
- Auditoría de progresión y validación: acciones con parámetros incorrectos devuelven errores sin mutar la partida; se rechazan identificadores heredados de Object.prototype, índices inválidos, historiales y decisiones narrativas malformados. Validación total sin excepciones ante guardados dañados.
- Descansar ya no devuelve a la vida a tripulantes fallecidos; no se pueden asignar ni dar apoyo a estos tripulantes. Entrada EVA bloqueada mientras hay un diálogo abierto.
- Prueba reproducible de 200 campañas Hécate con diferentes semillas y decisiones, más un recorrido UI de los siete capítulos sin modificar el guardado. Se conserva el esquema 5.
- Candidata RC: revisión humana de diversión, valoración artística, hardware físico y navegadores adicionales pendientes.

## Novedades v1.7.0
- 75 piezas decorativas colocadas manualmente en muros de los doce escenarios y tres plantas inferiores: criocámaras, perforadoras, raíces, altares, servidores, enfermería y maquinaria. No modifican colisiones ni geometría.
- Cinco retratos pixel art originales generados a partir de formas dibujadas en Canvas, variantes de siluetas enemigas, prólogo y cinco epílogos ilustrados en secuencias de tres paneles. Reproducción manual, omisión y repetición.
- Siete motivos musicales originales, capas de bajo y efectos diferenciados para pasos, recuperación, descifrado, combate, daño y salto FTL. Mezclador con volumen persistente; se silencian al ocultar la página. Manual actualizado, foco visible, movimiento reducido, menor actividad de sondeo del mando y cache de recuperación offline limitada a la versión instalada.
- Sin recursos externos ni cambios de formato de guardado. El arte es programático; no se afirma equivalencia a arte profesional dibujado a mano ni a cinemáticas de vídeo.

## Novedades v1.6.0
- Rediseño del renderer Canvas: pixel art nativo con siete familias visuales, detalles específicos por entorno, sprites diferenciados, objetos dibujados sin letras, tres diseños vectoriales exclusivos para los jefes orbitales y medidores de combate, iluminación local, interpolación visual de movimiento y destello de daño. La simulación sigue por turnos; efectos desactivables y respeto a movimiento reducido.
- Siete registros narrativos ampliados, siete intervenciones de tripulación, 21 consecuencias de decisiones, archivo de capítulos y epílogo individual según salud, estrés y lealtad. No se modifica el objetivo ni la economía.
- Sin nuevos recursos externos; compatible con guardados anteriores. El arte sigue siendo programático, no una colección de sprites profesionales dibujados a mano. Validación humana y hardware físico pendientes.

## Novedades v1.5.0
- Campaña Hécate independiente, accesible desde el puente; siete capítulos con destinos fijos, decisiones, cinco finales y secretos de los cinco tripulantes.
- Tres contactos orbitales con patrones de intención, escudos, láser, pulso iónico, misiles, reparación y retirada. Combate por turnos, no simulación en tiempo real.
- Tres facciones con reputación, siete puertos de comercio y tres intercambios por puerto. Logística específica de campaña: balizas por primer escaneo (+3 FTL, +2 oxígeno, +1 ración, +1 repuesto) y relevo al cerrar capítulos (+20 FTL, +14 oxígeno, +8 raciones, restauración parcial).
- La campaña exige los siete capítulos antes del desenlace. Clásico y Expanse conservan el objetivo anterior; partidas existentes sin campaña se conservan.
- Tres plantas secundarias opcionales (Cripta, Osario, Relé), ascensores desbloqueables y archivos recuperables. Tres motivos musicales originales sintetizados (puente, EVA, combate) y alternancia de postura del astronauta por paso. RC: no incluye animación continua ni validación humana completa.

## Novedades v1.4.0
- Survival EVA por defecto en interfaz, Clásico seleccionable y guardados activos intactos.
- Doce escenarios diseñados manualmente, cuatro nuevos: cripta de refrigeración, refinería de la noche, osario de los ecos y relé de las voces futuras. Tres familias de amenazas, sigilo con coste de oxígeno, pulso con cinco cargas y espera táctica.
- Registros originales, puzle de frecuencias, archivos secretos, botellas auxiliares, niebla de exploración e iluminación local. Audio sintetizado opcional por familia.
- Mando estándar vía Gamepad API, teclado y táctil; sin certificación de hardware físico ni pisos conectados. RC por turnos, no acción continua. Guardados Survival requieren esta versión.

## Novedades v1.3.0
- Exploración directa EVA en 2D con ocho mapas fijos diseñados manualmente: hielo, desierto, selva, fundición volcánica, santuario errante, estación orbital, pecio y plataforma atmosférica.
- Movimiento por casillas, colisiones, mamparo con tarjeta, guardián con patrulla, zonas peligrosas, oxígeno e integridad del traje.
- Inventario de campo: objetivo, tarjeta, registro científico, repuestos y kit médico. El botín se entrega al volver a la esclusa; la evacuación pierde la carga.
- Controles por teclado (WASD/flechas, E/espacio) y botones táctiles. Guardado de posición e inventario a cada acción; las expediciones tácticas clásicas continúan disponibles.
- Despliega tras escanear y seleccionar enclave y equipo. Durante EVA la nave no puede realizar otras operaciones. Cada enclave es de uso único incluso si evacúas.
- Ocho mapas reutilizados según bioma y enclave, no 144 mapas únicos. Exploración por turnos, no combate armado ni movimiento continuo. Compatible con esquema 5; las partidas antiguas sin EVA se mantienen. Una partida guardada durante EVA requiere v1.3.0 o posterior.
- RC: equilibrio, arte visual en dispositivos físicos y campaña humana completa pendientes.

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

## Black Horizon
Corte cenital original de AURORA con diez compartimentos y tripulación vinculada a las asignaciones reales. Siete fondos regionales, tres adversarios y HUD táctico compacto. PWA precarga los recursos. Motor y guardados intactos. RC parcial: tilesets EVA, retratos, ilustraciones y audio todavía requieren una producción artística integral.

- EVA: diez matrices de sprites de 16×16 originales (astronauta, tres amenazas y seis objetos), a escala 2× y con atlas SVG de referencia; contornos de pasillos según paredes adyacentes. Las geometrías originales no se modifican. Los sprites son pixel art creado en código, no ilustraciones profesionales dibujadas a mano.

## 2.1.0 — Cubiertas y tripulación
- Quince diseños de material, pasillos conectados según geometría, maquinaria de siluetas diferenciadas, marcas de zonas dibujadas solo sobre suelo libre. Mapas, IA, costes, colisiones y guardado intactos.
- Cinco retratos de 84×104 con siluetas y facciones individuales y caché de retratos. Animación EVA direccional y pulso orientado al contacto.
- Arte original programático; no se afirma calidad profesional de ilustración. Falta producción cinematográfica específica y revisión humana integral.
- Quince ilustraciones originales independientes para siete capítulos, tres paneles del prólogo y cinco finales. Imágenes SVG 600×300 integradas y disponibles offline. Pruebas de fixtures visuales separadas del recorrido real de campaña.
- Revisión visual: mayor legibilidad de zonas ya cartografiadas, sin revelar áreas desconocidas, variación de paneles y ambiente sonoro filtrado por entorno, sujeto a la preferencia de audio. Las pruebas no certifican calidad acústica ni FPS físicos.

## 2.2.0 — Arquitectura
Quince cubiertas basadas en cuatro familias de planos diseñadas explícitamente, 56 conjuntos de mobiliario sólido y objetivos protegidos. Nuevas EVA usan layoutRevision 2 por defecto; las partidas en curso anteriores y el modo clásico conservan su plano original. Survival original sigue seleccionable. No se modifica el esquema global 5. Animación de tripulación a través de puntos de conexión, daño visual y movimiento de criaturas. Las animaciones no añaden simulación física. Equilibrio y calidad artística requieren revisión humana.

## 2.3.0 — Original artwork
Generated original 4×4 transparent atlas, 32×32 cells, integrated in actual EVA renderer and room furniture. Existing graphics remain fallback if loading fails. Material detail and lighting are cached; fog and all collision geometry remain intact. Cutaway retains room coordinates. No new gameplay systems or save changes. Concept mockups are not gameplay screenshots.
- Exterior original de AURORA y tres siluetas hostiles rediseñadas; tira de salud real de los cinco tripulantes. No se han añadido armas, drones, escudos estratégicos ni otros sistemas ficticios de las maquetas.

## 2.4 — Tactical command deck
Viewport-centered three-column command bridge on desktop, responsive stacked layout on smaller screens. Crew portraits, health and stress, recent mission log, direct existing scan/extraction/jump commands and station links. Settings and original briefing are disclosures; all original controls remain accessible. Optional native browser fullscreen. Numeric crew markers match sidebar. No engine or save changes. Browser tests cover layout and actions; physical device and artistic review remain separate.

### 2.4.1
Desktop bridge fits the actual remaining viewport with the tactical system meters and ship controls visible; side rails scroll independently. Added viewport-height assertions after reviewing the initial screenshots.

## 2.5 — AURORA industrial art
Matching open-deck and closed combat hull silhouette, multi-tone beveled armor, panel wear, grilles, original gun mount decoration, twin engine nacelles, markings and glass cockpit. A decorative bridge overlay reflects existing hull integrity, never intercepts input, and respects reduced motion. No new weapons, engine mechanics, rooms, or save schema changes. Artwork is authored SVG rather than hand-painted raster.
