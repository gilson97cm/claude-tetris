# Tetris

Implementación del clásico **Tetris** en JavaScript vanilla, usando HTML5 Canvas y CSS. Sin dependencias externas, sin frameworks, sin proceso de build: solo abrir y jugar.

![Tech](https://img.shields.io/badge/HTML5-Canvas-orange)
![Tech](https://img.shields.io/badge/CSS3-blueviolet)
![Tech](https://img.shields.io/badge/JavaScript-Vanilla-yellow)

---

## Tabla de contenidos

- [Tetris](#tetris)
  - [Tabla de contenidos](#tabla-de-contenidos)
  - [Qué hace el proyecto](#qué-hace-el-proyecto)
  - [Cómo ejecutar el juego](#cómo-ejecutar-el-juego)
    - [Opción 1: abrir el archivo directamente](#opción-1-abrir-el-archivo-directamente)
    - [Opción 2: servidor local (recomendado)](#opción-2-servidor-local-recomendado)
  - [Controles](#controles)
  - [Skins](#skins)
    - [Añadir una skin](#añadir-una-skin)
  - [Cómo funciona](#cómo-funciona)
    - [1. `index.html`](#1-indexhtml)
    - [2. `style.css`](#2-stylecss)
    - [3. `game.js`](#3-gamejs)
    - [4. `skins/`](#4-skins)
    - [Flujo del juego](#flujo-del-juego)
  - [Tecnologías](#tecnologías)
  - [Estructura del proyecto](#estructura-del-proyecto)
  - [Personalización](#personalización)
  - [Licencia](#licencia)

---

## Qué hace el proyecto

Es una versión jugable del Tetris clásico con todas las mecánicas que esperarías:

- Tablero de **10 × 20** celdas.
- Las **7 piezas estándar** (I, O, T, S, Z, J, L) con colores diferenciados.
- **Piezas especiales** ocasionales:
  - Pentominós **+**, **U** e **Y** (12 % de las piezas en total).
  - **3×3 hueca** como reto (3 %).
  - **1×1** como recompensa: tras un Tetris (4 líneas a la vez) aparece en la vista previa.
- **Piezas de poder** (1×1): cada 5 líneas entra una al azar en la vista previa. Su efecto se activa al fijarse y la pieza se consume:
  - 💣 **Bomba**: destruye el área 3×3 centrada donde cae.
  - ⚡ **Rayo**: limpia la fila y la columna donde cae (lo de encima baja una fila).
  - 🎨 **Tinte**: convierte en comodines (★) todos los bloques del color sobre el que cae; si cae en el suelo o sobre un comodín, los del color más abundante. Una fila con algún comodín se completa aunque le falte un bloque.
  - 🧲 **Gravedad**: compacta los huecos de cada columna.
  - ❄️ **Congelar**: detiene la caída automática 5 s; puedes seguir moviendo, rotando y soltando piezas.
- **Rotación** con _wall kicks_ básicos (pequeños desplazamientos para que la pieza pueda rotar pegada a la pared).
- **Soft drop** (bajada acelerada) y **hard drop** (caída instantánea).
- **Pieza fantasma** (_ghost piece_): muestra dónde aterrizará la pieza actual.
- **Vista previa** de la siguiente pieza.
- **Sistema de puntuación** clásico de Tetris (100 / 300 / 500 / 800 multiplicado por nivel).
- **Combo**: limpiar líneas en turnos consecutivos multiplica sus puntos (x2, x3, x4…). Una pieza que no limpia lo reinicia; una pieza de poder que no limpia, no.
- **Bonus** (todos se multiplican por el nivel):
  - **T-spin**: 400 sin líneas; 800 / 1200 / 1600 con 1 / 2 / 3 líneas, en lugar de los puntos normales. Cuenta si la T se fija justo tras rotar con 3 o más esquinas bloqueadas.
  - **Back-to-back**: ×1,5 si un Tetris o T-spin con líneas sigue a otro sin limpiezas menores entre medias.
  - **Perfect clear**: +800 / 1200 / 1800 / 2000 por 1 / 2 / 3 / 4+ líneas si el tablero queda vacío (no lo multiplica el combo).
- **Efectos** al encadenar: destello de filas, textos, sacudida del tablero y sonidos que suben de tono con el combo.
- **Niveles** que aumentan cada 10 líneas y aceleran la caída.
- **Modo desafío**: elige un nivel en el panel **MODO**. Al superarlo puedes pasar al siguiente.
  1. **Contrarreloj**: limpia 40 líneas en 2 minutos.
  2. **Basura**: sobrevive 2 minutos con una fila de basura subiendo cada 10 s (la barra roja inferior avisa).
  3. **Bloques fijos**: limpia 20 líneas en un tablero con bloques pre-colocados.
  4. **Invisible**: limpia 15 líneas; las piezas dejan de verse al fijarse.
  5. **Rotación inversa**: limpia 40 líneas; el giro se invierte desde el nivel 3.
- **Skins**: cuatro apariencias completas (Retro, Neon, Pastel y Pixel art) que se cambian al instante en el panel **SKIN**. Más detalles en [Skins](#skins).
- **Pausa** y **Game Over** con opción de reinicio.

---

## Cómo ejecutar el juego

No hay nada que instalar ni compilar. Tienes dos opciones:

### Opción 1: abrir el archivo directamente

```bash
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

### Opción 2: servidor local (recomendado)

Cualquier servidor estático funciona. Algunos ejemplos:

```bash
# Con Python 3
python3 -m http.server 8000

# Con Node.js (npx)
npx serve .

# Con PHP
php -S localhost:8000
```

Después abre `http://localhost:8000` en el navegador.

---

## Controles

| Tecla     | Acción                            |
| --------- | --------------------------------- |
| `←` / `→` | Mover la pieza horizontalmente    |
| `↑` o `X` | Rotar la pieza en sentido horario |
| `↓`       | Soft drop (bajar más rápido)      |
| `Espacio` | Hard drop (caída instantánea)     |
| `P`       | Pausar / reanudar                 |
| `M`       | Activar / silenciar sonido        |

---

## Skins

Cada skin cambia la apariencia completa: los colores de las piezas, la forma de dibujar los bloques y los colores de la página.

| Skin          | Aspecto                                                |
| ------------- | ------------------------------------------------------ |
| **Retro**     | Bloques cuadrados y colores planos. Es la inicial      |
| **Neon**      | Fondo negro y bloques con resplandor (`shadowBlur`)    |
| **Pastel**    | Colores suaves y bloques de bordes redondeados         |
| **Pixel art** | Patrón de textura dibujado sobre cada bloque           |

Para cambiarla, pulsa su botón en la sección **SKIN** del panel derecho. Se aplica sin recargar la página ni reiniciar la partida, y la elección se guarda en `localStorage` (clave `tetris-skin`) para la próxima visita.

### Añadir una skin

1. Crea un archivo en `skins/`, por ejemplo `skins/oceano.js`, que registre la skin en `window.SKINS`:

   ```js
   (window.SKINS ??= {}).oceano = {
     name: 'Océano',          // texto del botón
     colors: [null, /* 19 colores, con los mismos índices que COLORS en game.js */],
     grid: '#12324a',         // líneas de la cuadrícula
     icon: '#ffffff',         // ★ y demás iconos
     css: { '--bg': '#041520', '--accent': '#4dd0e1' },
     drawBlock(context, px, py, size, color, colorIndex) {
       // px, py: esquina superior izquierda de la celda, en píxeles
       context.fillStyle = color;
       context.fillRect(px + 1, py + 1, size - 2, size - 2);
     },
   };
   ```

2. Cárgalo en `index.html` **antes** de `game.js`:

   ```html
   <script src="skins/oceano.js"></script>
   ```

Opcionales: `flash` (destello de las filas limpiadas) y `freeze` (borde y contador del congelado), útiles si el tablero es claro.

En `css` puedes redefinir cualquiera de las variables de `:root` en `style.css`; las que omitas conservan el valor de Retro:

| Variable                                                 | Uso                                                 |
| -------------------------------------------------------- | --------------------------------------------------- |
| `--bg`, `--text`, `--font`                               | Fondo, texto y tipografía de la página              |
| `--surface`, `--border`                                  | Fondo y borde del tablero y de la vista previa      |
| `--board-shadow`                                         | Sombra del tablero (valor completo de `box-shadow`) |
| `--accent`, `--accent-hover`, `--on-accent`              | Título, marcadores, opción activa y botones         |
| `--label`, `--muted`                                     | Etiquetas y texto secundario                        |
| `--control-bg`, `--control-border`, `--control-text`     | Teclas y botones de modo y skin                     |
| `--overlay-bg`, `--danger`, `--success`                  | Overlay y sus títulos de derrota y victoria         |
| `--radius`                                               | Radio de las esquinas, siempre con unidad (`0px`)   |

---

## Cómo funciona

El juego se compone de tres archivos principales y una carpeta de skins que cooperan:

### 1. `index.html`

Define la estructura visual:

- Un `<canvas id="board">` de **300 × 600** píxeles donde se renderiza el tablero.
- Un panel lateral con `SCORE`, `LINES`, `LEVEL`, vista de la siguiente pieza y la lista de controles.
- Un segundo panel con el combo, los selectores de modo y de skin, el objetivo y la lista de poderes.
- Un overlay para los estados **PAUSA** y **GAME OVER**.

### 2. `style.css`

Aporta el aspecto visual con estética _dark / retro arcade_: fondo oscuro, tipografía monoespaciada para los marcadores y _backdrop blur_ en los overlays. Los colores, el radio de las esquinas y la tipografía son variables CSS en `:root`, que cada skin puede redefinir.

### 3. `game.js`

Contiene toda la lógica del juego. A grandes rasgos:

- **Modelo del tablero**: una matriz `ROWS × COLS` donde cada celda guarda `0` (vacía) o un índice de color (1–12, 18 para un comodín, 19 para basura o bloques pre-colocados) que identifica la pieza.
- **Piezas**: definidas como matrices cuadradas. Para rotar se calcula la transposición + reverso de filas (`rotateCW`).
- **Detección de colisiones** (`collide`): comprueba que ninguna celda de la pieza salga del tablero ni se solape con bloques ya fijados.
- **Wall kicks** (`tryRotate`): si la rotación choca, intenta desplazar la pieza ±1 y ±2 columnas antes de descartar el giro.
- **Game loop** (`loop`): basado en `requestAnimationFrame`, acumula el tiempo transcurrido y baja la pieza una fila cuando se supera `dropInterval`.
- **Limpieza de líneas** (`clearLines`): recorre el tablero de abajo hacia arriba; cada fila completa se elimina y se inserta una vacía en la cima.
- **Puntuación**: usa la tabla clásica `[0, 100, 300, 500, 800]` multiplicada por el nivel actual y el combo, más los bonus (`scoreTurn`); el hard drop suma 2 puntos por celda recorrida y el soft drop 1 punto por fila.
- **Nivel y velocidad**: el nivel sube cada 10 líneas; la velocidad de caída se calcula como `max(100, 1000 − (level − 1) × 90)` milisegundos.
- **Ghost piece** (`ghostY`): proyecta la posición final de la pieza actual hacia abajo y la dibuja con `globalAlpha = 0.2`.

### 4. `skins/`

Un archivo por skin (`neon.js`, `pastel.js` y `pixel.js`) con su paleta, sus variables CSS y su función `drawBlock`. Retro está integrada en `game.js`. Al elegir una skin, `applySkin` aplica sus variables a la página y el juego pasa a dibujar con su paleta y su función.

### Flujo del juego

```
init()
  ├─ createBoard()                  → matriz vacía
  ├─ next = createPiece(randomType())
  ├─ spawn()                        → mueve next a current y genera nueva next
  └─ requestAnimationFrame(loop)
        ↓
   loop(timestamp)
     ├─ acumula dt
     ├─ si dt ≥ dropInterval → baja la pieza o llama a lockPiece()
     ├─ draw()  (grid + tablero + ghost + pieza actual)
     └─ requestAnimationFrame(loop)

   keydown → mover / rotar / soft-drop / hard-drop / pausa
```

Cuando una pieza recién generada ya colisiona al aparecer (`spawn`), se dispara `endGame()` y se muestra el overlay de **Game Over**.

---

## Tecnologías

- **HTML5** — marcado y dos elementos `<canvas>` (tablero y vista previa).
- **CSS3** — _flexbox_, variables de color, `backdrop-filter` y `box-shadow`.
- **JavaScript (ES6+) vanilla** — `const`/`let`, _arrow functions_, _spread operator_, `Array.from`, _template literals_…
- **Canvas 2D API** — para todo el renderizado del juego.
- **`requestAnimationFrame`** — para el bucle de juego sincronizado con el navegador.

**Sin dependencias.** No hay `package.json`, ni bundler, ni transpilador.

---

## Estructura del proyecto

```
03-tetris/
├── index.html      # Estructura del DOM y canvas
├── style.css       # Estilos del juego y variables de tema
├── game.js         # Toda la lógica del Tetris y la skin Retro
├── skins/
│   ├── neon.js     # Skin Neon
│   ├── pastel.js   # Skin Pastel
│   └── pixel.js    # Skin Pixel art
└── README.md
```

---

## Personalización

Algunos parámetros fáciles de tunear en `game.js`:

| Constante      | Significado                              | Por defecto           |
| -------------- | ---------------------------------------- | --------------------- |
| `COLS`         | Columnas del tablero                     | `10`                  |
| `ROWS`         | Filas del tablero                        | `20`                  |
| `BLOCK`        | Tamaño en píxeles de cada celda          | `30`                  |
| `COLORS`       | Paleta de Retro, por tipo de pieza       | 19 colores            |
| `MODES`        | Desafíos: objetivo, tiempo y reglas      | clásico + 5           |
| `PENTOMINO_CHANCE` | Probabilidad de pentominó (+, U, Y) | `0.12`             |
| `HOLLOW_CHANCE` | Probabilidad de la 3×3 hueca          | `0.03`                |
| `LINES_PER_POWER` | Líneas entre piezas de poder       | `5`                   |
| `FREEZE_MS`    | Duración de Congelar en ms               | `5000`                |
| `LINE_SCORES`  | Puntos por 1, 2, 3 o 4 líneas eliminadas | `[0,100,300,500,800]` |
| `dropInterval` | Velocidad inicial de caída en ms         | `1000`                |

Los colores de la página están en las variables de `:root` de `style.css`. Los de las demás skins, en su archivo de `skins/` (ver [Skins](#skins)).

> Si cambias `COLS`, `ROWS` o `BLOCK`, recuerda ajustar también `width` y `height` del `<canvas id="board">` en `index.html` para que coincida (`COLS × BLOCK` × `ROWS × BLOCK`).

---

## Licencia

Proyecto de uso libre con fines educativos y de práctica.
