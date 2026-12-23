# El Armario de Rachi 🎀

Juego de vestir (dress-up) para el navegador: estilo libre, desafíos de moda con jueces,
tienda de prendas con monedas, regalo diario, looks guardados y descarga en PNG.

Stack: **Vite + React 19 + TypeScript + Tailwind CSS v4**. Sin base de datos: el progreso se
guarda en `localStorage` (clave `armario-rachi-v1`).

## Usar

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # genera dist/ (estático, se puede subir a Netlify, Vercel, GitHub Pages…)
pnpm preview
```

## Estructura

- `src/data/catalog.ts` – catálogo de prendas: nombre, estilos (tags) y precio. Precio 0 = gratis.
- `src/data/palettes.ts` – paletas de piel, cabello, ojos, labios y colores de prendas.
- `src/doll/art.ts` – cabello, rostro y fondos dibujados en SVG (espacio 800×1200 de las capas).
- `src/doll/layers.ts` – orden de las capas del muñeco.
- `src/game/challenges.ts` – desafíos, puntuación, jueces y rivales.
- `src/ui/*` – pantallas (Inicio, Estudio, Desafíos, Pasarela, Armario).
- `PLAYER_NAME` / `GAME_TITLE` en `src/game/state.ts` para personalizar el nombre.

## Assets

Las imágenes originales (`../invitacion/assets/assets`) se convierten a WebP, miniaturas y el
cuerpo base con:

```bash
python3 scripts/build_assets.py ../invitacion/assets/assets   # requiere Pillow
```

Se excluyen las armas (`hand_weapons` y la espada de `decor BG and front/19`). El cuerpo base se
genera a partir de la silueta de `body decor/1.png` y su color de piel es editable.

## Colección casual (extra-assets)

`python3 scripts/build_extra.py` procesa `extra-assets/feminine casual outfits/` hacia `public/layers/x-*` y `public/thumbs/x-*`.
El cabello se guarda como máscara (`-m`) + sombreado gris (`-s`) para teñirlo con cualquier color de la paleta.
Los peinados están en `src/data/hair.ts` y las prendas al final de `src/data/catalog.ts`.

## Instalable y sin internet

La versión publicada (`pnpm build`) incluye `public/manifest.webmanifest` y `public/sw.js`: en el teléfono se puede
"Agregar a pantalla de inicio" y funciona sin conexión después de la primera visita.
Si vuelves a generar imágenes con el mismo nombre (por ejemplo con `build_assets.py`), sube la versión de `CACHE`
en `public/sw.js` (`armario-v1` → `armario-v2`) para que los teléfonos descarguen las nuevas.

## Notitas sorpresa

`src/game/sweet.ts`: apodos (`NICKNAMES`), emojis, frases por evento, probabilidad de cada evento (`CHANCE`),
logros únicos (`MILESTONES`), la calma entre notitas (`COOLDOWN`, 2.5 min) y el máximo por sesión (`SESSION_MAX`).
Los logros ya mostrados se guardan en `localStorage` (`armario-rachi-sweet`).

## Boutique (clientas)

`src/game/clients.ts`: las 5 clientas (Sofía, Lirio, Kira, Doña Carmen, Marina) con su piel, cabello, rostro,
rasgos fijos (`traits`, no se pueden quitar), ropa con la que llegan, complexión (`build`) y sus pedidos
(estilos, fondos y algo que piden sí o sí). `judgeClient` califica de "Muy mal" a "¡Excelente!" y da propina;
si se vuelve a vestir a la misma clienta solo se paga la mejora. Pantallas en `src/ui/Boutique.tsx`.

## Carta secreta

`src/data/letter.ts`: título, párrafos y firma de la carta, y las metas para desbloquearla
(`unlock.stars` estrellas en desafíos **o** `unlock.happyClients` clientas "¡Excelente!").
Se abre sola una vez en el menú y luego queda el botón 💌 para releerla.

## Eventos de temporada

`src/game/events.ts`: cada evento tiene fechas (`from`/`to`, puede cruzar el año), un fondo especial,
una clienta de temporada y un multiplicador del regalo diario. Hoy: Navidad (20 dic → 6 ene).

## Copia de seguridad

Ajustes → "Guardar copia" descarga un `.json` con todo el progreso; "Restaurar copia" lo vuelve a cargar
(pide confirmación). Lógica en `src/game/backup.ts`.
