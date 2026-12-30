# StreamNest

**Versión 0.63.0 · AGPL-3.0**

Aplicación local de automatización para directos. Reúne herramientas de interacción, puntos virtuales, chat, ranking, alertas, widgets y un simulador sin requerir Streamer.bot ni TikFinity. Está desarrollada con Node.js, TypeScript, SQLite y WebSocket.

## Instalación

Requiere Node.js 24.13 o superior de la serie 24 y npm. Las dependencias no se distribuyen en este paquete.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm start
```

Abre http://127.0.0.1:3210. Para Windows también se incluyen INSTALAR.cmd e INICIAR.cmd. Mantén abierto el servidor durante el directo. El simulador permite probar el funcionamiento sin transmitir.

## Funciones y límites

- Widgets de navegador para OBS o LIVE Studio y editor de composición.
- Reglas de eventos, comandos, puntos virtuales, ranking y alertas.
- Juegos con puntos ficticios, sin valor monetario ni canje.
- Lector de chat, voces locales y una opción de voz en línea.
- Integración experimental con TikTok LIVE mediante un conector externo; el acceso puede depender de un servicio de firma y no está garantizado.
- Integración opcional con Spotify mediante autorización de la propia cuenta.

El servidor está diseñado para ejecutarse en loopback, no como servicio público. No abras el puerto a Internet. Los usuarios deben configurar sus propias cuentas y credenciales. El calendario de temas utiliza la zona horaria local del equipo. Los datos se crean localmente en `data/`; esa carpeta está excluida del control de versiones.

## Desarrollo

```sh
npm test
npm run check
```

La aplicación y sus pruebas se incluyen como código fuente.

## Licencia

Copyright © 2026 StreamNest contributors.

El código original y los recursos propios de StreamNest se distribuyen bajo la [GNU Affero General Public License v3.0](LICENSE) (SPDX: AGPL-3.0-only). El software se entrega sin garantías. Si redistribuyes versiones modificadas o permites su uso por una red, cumple las obligaciones de la licencia, incluida la disponibilidad del código fuente correspondiente cuando corresponda.

El software, fuentes y recursos de terceros conservan sus propias licencias. Consulta [avisos de terceros](THIRD_PARTY/AVISOS.md). No se incluyen credenciales, datos personales ni dependencias instaladas.

## English

StreamNest is a local livestream automation toolkit featuring a browser-based widget studio, virtual points, chat, alerts, rankings and an offline event simulator. It does not require Streamer.bot or TikFinity. TikTok LIVE connectivity is experimental; external service availability is not guaranteed. No personal account data or installed dependencies are bundled.

Install Node.js 24.x, then run `npm ci --ignore-scripts --no-audit --no-fund` and `npm start`. Visit http://127.0.0.1:3210. Run `npm test` to execute the automated test suite.

## License

StreamNest-owned code and assets are licensed under [AGPL-3.0-only](LICENSE). Third-party components retain their respective licenses; see [third-party notices](THIRD_PARTY/AVISOS.md).
