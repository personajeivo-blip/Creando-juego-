# SWORD — Fase 1

Prototipo HTML5 Canvas 2D para validar el motor base de movimiento y física de SWORD.

## Ejecutar

Abre `index.html` en un navegador moderno o sirve la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8080
```

Después visita `http://localhost:8080`.

## Controles

- Teclado: `A`/`D` o flechas izquierda/derecha para moverse.
- Salto: `W`, flecha arriba o barra espaciadora.
- Android: botones táctiles en pantalla.

## Alcance de esta fase

Incluye aceleración, desaceleración, velocidad horizontal configurable, gravedad, fuerza de salto, límite de caída, detección de suelo, colisiones con plataformas y obstáculos, límites laterales y reinicio seguro si el personaje cae fuera del escenario. Usa una figura geométrica provisional; no se implementan combate, enemigos, mapas ni inventarios.
