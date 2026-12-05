---
title: "Node 24.22: res.write nunca emite 'drain' con texto UTF-8"
description: "Una respuesta HTTP en streaming se queda colgada a mitad en Node 24.22+ si escribes strings con tildes o ñ. Versiones afectadas y cómo evitarlo."
slug: node-24-22-http-drain-no-se-emite
pubDate: 2026-12-08
tags: [node, http, streams]
draft: true # programado
---

Un endpoint que exporta un CSV o un NDJSON en streaming deja de responder a mitad de la descarga después de actualizar a Node 24.22. No hay error ni excepción: `res.write()` devuelve `false`, el código espera el evento `'drain'` y ese evento nunca llega.

## El problema

Es una regresión de `http.ServerResponse` reportada en el [issue nodejs/node#66781](https://github.com/nodejs/node/issues/66781). Afecta a respuestas *chunked* (sin `Content-Length`) cuando se escriben **strings** con caracteres de más de un byte en UTF-8: `é`, `ñ`, `ã`, emojis, texto en árabe o en chino. El duplicado [#66924](https://github.com/nodejs/node/issues/66924) da el rango: desde Node 24.22.0 en la línea 24 y desde 26.9.0 en la 26.

Según el issue, Node compara bytes del socket con longitudes contadas en unidades de texto. Con texto multibyte esas cuentas no cuadran, `writableLength` llega a 0 y el `'drain'` pendiente nunca se emite.

Para la prueba se escribió un servidor que manda 20 000 filas como `1;café;São Paulo;ñandú;xxx…` y espera `'drain'` cada vez que `write()` devuelve `false`. Un cliente en el mismo proceso lee la respuesta. Si pasan 3 segundos sin `'drain'`, el script lo informa y termina.

```js
// stream.mjs
import http from 'node:http';
import { once } from 'node:events';

const asBuffer = process.argv[2] === 'buffer';
const ROWS = 20000;
const row = (i) => `${i};café;São Paulo;ñandú;${'x'.repeat(i % 120)}\n`;

const server = http.createServer(async (req, res) => {
  res.setHeader('content-type', 'text/csv; charset=utf-8');
  for (let i = 0; i < ROWS; i++) {
    const chunk = asBuffer ? Buffer.from(row(i)) : row(i);
    if (!res.write(chunk)) {
      const t = setTimeout(() => {
        console.log(`${process.version} ${asBuffer ? 'buffer' : 'string'}: sin 'drain' en la fila ${i}`,
          { writableLength: res.writableLength, socketWritableLength: res.socket.writableLength });
        process.exit(1);
      }, 3000);
      await once(res, 'drain');
      clearTimeout(t);
    }
  }
  res.end();
});

server.listen(0, '127.0.0.1', () => {
  http.get(`http://127.0.0.1:${server.address().port}/`, (res) => {
    let bytes = 0;
    res.on('data', (c) => { bytes += c.length; const s = Date.now(); while (Date.now() - s < 1); });
    res.on('end', () => { console.log(`${process.version} ${asBuffer ? 'buffer' : 'string'}: OK, ${bytes} bytes`); process.exit(0); });
  });
});
```

Resultado en Windows, con cada versión de Node instalada con `npm install node@<versión>`:

```text
v24.21.0 string: OK, 1817290 bytes
v24.21.0 buffer: OK, 1817290 bytes
v24.22.0 string: sin 'drain' en la fila 2207 { writableLength: 0, socketWritableLength: 0 }
v24.22.0 buffer: OK, 1817290 bytes
v24.23.0 string: sin 'drain' en la fila 2207 { writableLength: 0, socketWritableLength: 0 }
v24.23.0 buffer: OK, 1817290 bytes
v26.14.0 string: OK, 1817290 bytes
```

Hay tres cosas que se ven en la salida:

- Node 24.23.0, la última versión 24 publicada en npm al escribir esto, sigue afectada.
- Node 26.14.0 ya no falla.
- Escribir los mismos datos como `Buffer` evita el problema en todas las versiones probadas.

El arreglo es el [PR #66782](https://github.com/nodejs/node/pull/66782), que se fusionó en `main` el 7 de noviembre de 2026. En el issue, el 15 de noviembre todavía se pedía portarlo a la línea 24.

Bajar a 24.21 no es buena idea: según el mismo issue, la 24.22.1 trae parches de seguridad que la 24.21 no tiene.

## La solución

Mientras la línea 24 no incluya el arreglo, escribe `Buffer` en lugar de strings. Si puedes cambiar de versión mayor, Node 26.14.0 pasó la prueba sin cambios en el código.

### 1. Convierte cada chunk a `Buffer` antes de escribirlo

```js
// src/export-csv.mjs
import { once } from 'node:events';

export async function writeRows(res, rows) {
  for (const row of rows) {
    // Buffer: el socket cuenta bytes y la cuenta de 'drain' cuadra.
    if (!res.write(Buffer.from(row, 'utf8'))) {
      await once(res, 'drain');
    }
  }
  res.end();
}
```

En la prueba, este cambio basta para que las 20 000 filas lleguen completas en 24.22.0 y 24.23.0.

### 2. Si usas `pipe` o `pipeline`, convierte el stream

Según un comentario del issue, `Readable.from(strings).pipe(res)` también se cuelga, porque `pipe` espera el mismo `'drain'`. Un `Transform` que convierta a `Buffer` antes de `res` lo evita (código no ejecutado en la prueba):

```js
// src/export-stream.mjs
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const toBuffer = new Transform({
  transform(chunk, _enc, cb) {
    cb(null, typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk);
  },
});

export function streamRows(res, rows) {
  return pipeline(Readable.from(rows), toBuffer, res);
}
```

### 3. Fija la versión de Node en Docker y CI

Si tu imagen usa `node:24-slim`, cada rebuild puede traer una versión distinta de la línea 24. Comprueba cuál corre en producción:

```bash
docker run --rm node:24-slim node --version
```

Cuando una 24.x incluya el PR #66782, vuelve a pasar el script de prueba con esa versión antes de quitar la conversión a `Buffer`.

## Troubleshooting

### Con texto solo ASCII no pasa nada

Coincide con el issue: si cada carácter ocupa un byte, la cuenta de bytes y la de caracteres son iguales. El fallo aparece en cuanto los datos traen una tilde, por eso puede salir en producción y no con los datos de prueba.

### Librerías que se cuelgan sin que tu código use `'drain'`

Clientes y adaptadores que escriben strings en un stream HTTP también se cuelgan: el issue enlaza arreglos en [`clickhouse-js`](https://github.com/ClickHouse/clickhouse-js/pull/1259), que pasó a escribir `Buffer`, y en `homebridge-config-ui-x`, entre otros. Un miembro del equipo de Node comenta además que el PR que causó la regresión rompió `serverless-http` y `serverless-express`, porque sus respuestas simuladas no definían `writableLength`. Si una dependencia de ese tipo deja de terminar sus respuestas tras actualizar Node, revisa sus issues abiertos antes de depurar tu código.

### Otras regresiones de la línea 24

No es la primera actualización menor de Node 24 que rompe código HTTP que funcionaba. Ver también [node-fetch Premature close tras actualizar a Node 24.17](/blog/node-fetch-premature-close-node-24-17/) y [JavaScript heap out of memory tras actualizar a Node 24.19](/blog/javascript-heap-out-of-memory-node-24-19/).
