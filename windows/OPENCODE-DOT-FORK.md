# Coucou — fork «punto OpenCode» (Windows)

Este fork cambia Coucou para que viva siempre como un punto de actividad en el
borde superior de la pantalla, y para que su única integración de agentes sea
**OpenCode 2.5**.

## Qué cambia

- **Punto siempre visible**: al plegarse, la isla ya no dibuja la forma negra
  del notch ni muestra la hora/Mochi. Queda un círculo de 12 px dentro de una
  ventana de 26×26 (fácil de pulsar) y el fondo de la isla es transparente.
- **Color por estado**:
  - ámbar `#F5A524` — un permiso espera Allow/Deny (y `ratelimit`);
  - azul `#3B9EFF` — el agente hace una pregunta;
  - cian `#22D3EE` — está trabajando;
  - verde `#34D399` — el turno terminó bien (se queda 2 min o hasta que abras);
  - rojo `#F4505E` — el turno falló;
  - violeta/índigo — pensando/buscando;
  - gris `#8E939C` — en reposo.
  Los estados que piden atención (permiso, pregunta, error) laten.
- **Abrir**: clic en el punto abre al instante; dejar el ratón encima **1 s**
  también abre. Si lo mueves fuera antes, se cancela. Ya no hay «peek» al pasar
  el ratón.
- **Arrastrar**: mantén pulsado el punto y muévelo; sigue al cursor por el
  borde superior. Al soltarlo, la posición se guarda en `islandAnchor`
  (0 = izquierda, 0.5 = centro, 1 = derecha) y se restaura al reiniciar.
- **Solo OpenCode**: desaparecen del catálogo Claude Code, Cursor,
  Antigravity, Codex, Gemini CLI, Copilot CLI, Muse Code, Amp y Hermes. La
  página Settings → Agents solo ofrece el plugin de OpenCode; los hooks de
  Claude Code que ya estuvieran instalados se ignoran.
- **Plugin de OpenCode actualizado a la API 2.5**:
  - `session.created`, `session.idle`, `session.error`, `session.deleted`;
  - `session.execution.started/succeeded/failed` (OpenCode 2);
  - `tool.execute.before/after` para los pasos y diffs;
  - `permission.asked/updated` → pide decisión al punto y responde con
    `ctx.permission.reply` (Allow = `once`, Deny = `reject`), con vuelta atrás
    al prompt de OpenCode si no hay respuesta;
  - `ctx.event.subscribe()` y `ctx.location.directory` de la API V2;
  - sigue exportando la forma V1 (`CoucouPlugin`) para versiones antiguas.

## Compilar

Requisitos en Windows:

- Node 20+ (probado con Node 25);
- Rust estable (`rustup`) con el target MSVC;
- **Visual Studio Build Tools** con la carga de trabajo
  «Desarrollo para el escritorio con C++» (link.exe);
- WebView2 (viene con Windows 10/11).

```powershell
cd windows
npm install
npm run tauri dev      # desarrollo
# o
npm run pack           # instalador
```

`npm run tauri dev` ejecuta antes `cargo build --release -p coucou-hook`
(lo hace el script `predev`). `npm run dev` solo levanta Vite, no la app.

## Instalar el plugin de OpenCode

En la app: **Settings → Agents → OpenCode → Install hooks…**, revisa el diff y
confirma. Escribe:

```
%USERPROFILE%\.config\opencode\plugins\coucou.js
```

Reinicia OpenCode. El plugin arranca `coucou-hook.exe` (la ruta se genera sola
desde la instalación de Coucou) y funciona igual en la TUI y en la app de
escritorio, porque corre en el servidor de OpenCode.

## Notas

- No se ha compilado en este entorno (no hay Rust/MSVC instalados); el
  frontend sí pasa `tsc --noEmit` y `vite build`.
- Los tests upstream que asumen los agentes eliminados fallan; los de
  `closed.ts` pasan. Es esperado en un fork que recorta el catálogo.
- Uso personal: licencia MIT. Si distribuyes el fork, quita el nombre Coucou,
  Mochi y los sonidos (no son MIT).
