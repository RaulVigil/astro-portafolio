---
title: "Vite proxy: connect ECONNREFUSED ::1 al usar localhost"
description: "El proxy de Vite da ECONNREFUSED ::1 o 127.0.0.1 aunque el backend está arriba. Por qué localhost cae en IPv6 y cómo fijar host y target."
slug: vite-proxy-econnrefused-localhost-ipv6
pubDate: 2026-12-11
tags: [vite, node, http]
draft: true # programado
---

```text
[vite] http proxy error: /api/x
Error: connect ECONNREFUSED ::1:3591
    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1637:16)
```

El backend responde en `http://127.0.0.1:3591` si lo abres directamente, pero la misma petición a través del proxy de Vite devuelve 502. También pasa al revés: el servidor de Vite responde en `http://localhost:5173` y `http://127.0.0.1:5173` da `ECONNREFUSED`.

## El problema

`localhost` tiene dos direcciones: `::1` (IPv6) y `127.0.0.1` (IPv4). Desde Node 17, el resolvedor las devuelve en el orden del sistema operativo, sin priorizar IPv4. En la prueba, en Windows 11 con Node 22.19:

```text
localhost => [{"address":"::1","family":6},{"address":"127.0.0.1","family":4}]
```

Eso produce dos fallos distintos.

**1. Vite escucha solo en IPv6.** Con el `server.host` por defecto (`localhost`), Vite 8.1.1 abrió el puerto únicamente en `::1`:

```text
TCP    [::1]:5191             [::]:0                 LISTENING       30180
TCP    127.0.0.1:3591         0.0.0.0:0              LISTENING       34680
```

Cualquier cliente que use `127.0.0.1` explícitamente no llega:

```text
$ curl http://127.0.0.1:5191/
curl: (7) Failed to connect to 127.0.0.1 port 5191 after 2021 ms: Could not connect to server
```

Desde Node, `fetch('http://127.0.0.1:5191/')` da `connect ECONNREFUSED 127.0.0.1:5191`. Es el caso del [issue vitejs/vite#23312](https://github.com/vitejs/vite/issues/23312): una app de Vite detrás del proxy de otra, en un monorepo en Windows. El equipo lo cerró sin cambios: Vite pasa `server.host` tal cual a `listen()` de Node, y escuchar en las dos familias con `localhost` ya se había descartado en issues anteriores.

**2. El proxy intenta `::1` y el backend solo escucha en IPv4.** Un backend con `listen(3591, '127.0.0.1')` o un contenedor Docker publicado solo en IPv4 no acepta conexiones en `::1`. Node 20 y posteriores activan por defecto `autoSelectFamily` (*happy eyeballs*): prueban las dos direcciones y se quedan con la que responde. En la prueba, con la configuración por defecto, el proxy a `http://localhost:3591` funcionó:

```text
{"ok":true,"host":"127.0.0.1"} [200]
```

Al desactivar esa función con `NODE_OPTIONS=--no-network-family-autoselection`, que es lo que pasa en Node 18 o en entornos que la apagan, aparece el error del principio y el navegador recibe un 502.

## La solución

Usa direcciones IP explícitas en los dos extremos.

### 1. Apunta el `target` del proxy a la IP del backend

```js
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3591',
        changeOrigin: true,
      },
    },
  },
});
```

En la prueba, con la autoselección desactivada, el proxy pasó de 502 a 200. Si tu backend escucha solo en IPv6, usa `http://[::1]:3591`.

### 2. Fija la dirección en la que escucha Vite

Si otro proceso (un proxy, Playwright, un contenedor, Postman) se conecta a Vite por `127.0.0.1`:

```js
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '127.0.0.1',
  },
});
```

En la prueba, con `--host 127.0.0.1`, Vite escuchó en `127.0.0.1:5191` y respondió tanto a `http://127.0.0.1:5191/` como a `http://localhost:5191/`: el navegador y `curl` reintentan con IPv4 si IPv6 falla.

`server.host: true` (o `'0.0.0.0'`) también funciona y es la salida que propone el issue #23312, pero expone el servidor de desarrollo a tu red local.

### 3. Revisa en qué dirección escucha cada proceso

En Windows:

```powershell
netstat -ano | findstr :5173
```

En Linux o macOS:

```bash
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

Si ves `[::1]` en un lado y apuntas a `127.0.0.1` desde el otro, ese es el fallo.

## Troubleshooting

### `ECONNREFUSED 127.0.0.1` dentro de Docker

Dentro de un contenedor, `127.0.0.1` es el propio contenedor, no tu equipo. Si Vite corre en Docker y tiene que verse desde fuera, necesita `server.host: '0.0.0.0'`. Es el mismo problema que en [Astro en Docker da 502 Bad Gateway: falta HOST=0.0.0.0](/blog/astro-node-docker-502-bad-gateway-host/).

### `ETIMEDOUT` en lugar de `ECONNREFUSED`

El issue #23312 reporta los dos (`AggregateError [ECONNREFUSED]` y `AggregateError [ETIMEDOUT]`). El `AggregateError` indica que Node probó varias direcciones y fallaron todas: revisa que el backend esté levantado y en qué puerto escucha antes de tocar la configuración.

### El puerto está ocupado y Vite cambia a otro

Si Vite arranca en `5174` porque `5173` está ocupado, el `target` de otra app apunta a un puerto equivocado. Con `server.strictPort: true` Vite falla en lugar de cambiar de puerto. Para encontrar el proceso que lo ocupa, ver [EADDRINUSE: el puerto 4321 ya está en uso](/blog/eaddrinuse-astro-node-puerto-en-uso/), que aplica igual al 5173.
