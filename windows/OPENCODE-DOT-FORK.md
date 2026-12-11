# Coucou — fork «punto OpenCode» (Windows)

Este fork cambia Coucou para que viva siempre como un punto de actividad en el
borde superior de la pantalla, y para que su única integración de agentes sea
**OpenCode 2.5**.

## Qué cambia

- **Punto siempre visible**: al plegarse, la isla ya no dibuja la forma negra
  del notch ni muestra la hora/Mochi. Queda un círculo de 12 px dentro de una
  ventana de 26×26 (fácil de pulsar) y el fondo de la isla es transparente.
- **Color por estado**:
  - morado `#A855F7` — un permiso o una pregunta esperan (doble parpadeo);
  - cian `#22D3EE` — está trabajando;
  - verde `#34D399` — el turno terminó bien (se queda 2 min o hasta que abras);
  - rojo `#F4505E` — el turno falló;
  - violeta/índigo — pensando/buscando;
  - gris `#8E939C` — en reposo.
  Los permisos y las preguntas hacen **dos parpadeos rápidos, una pausa y otra vez**.
- **Abrir**: clic en el punto abre al instante; dejar el ratón encima **1 s**
  también abre. Si lo mueves fuera antes, se cancela. Ya no hay «peek» al pasar
  el ratón. El punto se cierra **5 s después** de que el cursor salga de la isla
  (o del punto), también si la isla se quedó abierta por un descuido.
- **Sin salto al abrir**: la ventana es siempre el panel completo; la pestaña y
  la tarjeta se dibujan dentro. La ventana no se mueve ni cambia de tamaño al
  abrir/cerrar, así que el notch ya no «se teletransporta» a la izquierda.
- **Arrastrar y monitores**: mantén pulsado el punto y muévelo; sigue al cursor,
  puede cruzar al segundo monitor, y guarda `screen` + `islandAnchor` para el
  siguiente arranque.
- **Sin gorro**: Mochi se dibuja sin el conjunto estacional (el gorro de Navidad
  de diciembre); la ropa se puede seguir eligiendo a mano en el armario.
- **Varias sesiones**: cada sesión de OpenCode tiene su propia píldora (la
  primera reutiliza la de OpenCode; las demás `agent_opencode_<id>`), con sus
  pasos y su posición en la cola de permisos/preguntas. La tarjeta muestra
  `+N` cuando hay peticiones en cola.
- **Sin cajas de servicios**: Resend, n8n, Vercel y GitHub ya no ocupan la
  tarjeta principal; la tarjeta de Coucou ocupa todo el ancho. Siguen
  disponibles en Ajustes → Integraciones si algún día hacen falta.
- **GitHub en rojo**: el color de su píldora es `#FF3B30`.
- **Barra de cuenta atrás**: oculta (se rompía y a veces no desaparecía).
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
