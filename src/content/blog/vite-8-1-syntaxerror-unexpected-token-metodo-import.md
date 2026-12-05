---
title: "Vite 8.1.0: SyntaxError Unexpected token '(' solo en dev"
description: "Vite 8.1.0 en dev reescribe los métodos llamados import y el navegador lanza SyntaxError. Por qué pasa solo en dev y qué versión lo corrige."
slug: vite-8-1-syntaxerror-unexpected-token-metodo-import
pubDate: 2026-12-07
tags: [vite, javascript]
draft: true # programado
---

Después de actualizar a Vite 8.1.0, `vite build` funciona pero `vite dev` deja la página en blanco y la consola del navegador muestra `Uncaught SyntaxError: Unexpected token '('`. El problema aparece si tu código o una dependencia tiene un método llamado `import`.

## El problema

`import` es un nombre de método válido en JavaScript (`class Store { import() {} }`, `obj.import()`). En el servidor de desarrollo, el plugin `vite:import-analysis` de Vite 8.1.0 confunde ese método con una importación dinámica `import(...)` y reescribe su lista de parámetros. Según el [issue #22750](https://github.com/vitejs/vite/issues/22750), la causa es un bug de `es-module-lexer` 2.x, la librería que Vite usa para detectar los imports ([es-module-lexer#208](https://github.com/guybedford/es-module-lexer/issues/208)).

Para la prueba se usó un proyecto mínimo con Vite 8.1.0 y Node 22.19 en Windows, con este módulo:

```js
// src/store.js
export class Store {
  async import(keys, values) {
    return keys.map((k, i) => [k, values[i]]);
  }
}
```

Al pedir el módulo al servidor de desarrollo (`curl http://localhost:5191/src/store.js`), Vite lo devuelve así:

```text
import { injectQuery as __vite__injectQuery } from "/@vite/client";// src/store.js
export class Store {
  async import(__vite__injectQuery(keys, 'import'), values) {
    return keys.map((k, i) => [k, values[i]]);
  }
}
```

Una lista de parámetros no puede contener una llamada a función, así que el navegador rechaza el módulo entero. `node --check` sobre esa salida da el mismo error:

```text
  async import(__vite__injectQuery(keys, 'import'), values) {
                                  ^

SyntaxError: Unexpected token '('
```

El terminal de Vite deja una pista antes del fallo: trata el método como una importación dinámica que no puede analizar.

```text
[vite] (client) warning:
src/store.js
1  |  // src/store.js
2  |  export class Store {
3  |    async import(keys, values) {
   |                 ^^^^
4  |      return keys.map((k, i) => [k, values[i]]);
5  |    }
The above dynamic import cannot be analyzed by Vite.
See https://github.com/rollup/plugins/tree/master/packages/dynamic-import-vars#limitations for supported dynamic import formats. If this is intended to be left as-is, you can use the /* @vite-ignore */ comment inside the import() call to suppress this warning.

  Plugin: vite:import-analysis
```

El build de producción no pasa por ese plugin y no se rompe. Por eso el error parece "solo de mi máquina".

En el issue, varios usuarios lo encontraron sin un solo método `import` en su código: venía de sus dependencias. Se citan `@tensorflow/tfjs-converter` (clase `HashTable`), `@polymer/polymer` (`DomModule.import`), el SDK de PocketBase (`CollectionService.import`) y paquetes de DevExpress. Según esos reportes, falla también con las dependencias pre-empaquetadas por `optimizeDeps`.

## La solución

Actualiza Vite. En la prueba, el mismo proyecto con Vite 8.1.1 sirve el método sin cambios y `node --check` lo acepta. El arreglo se publicó en el [PR #22838](https://github.com/vitejs/vite/pull/22838), que sube `es-module-lexer` a 2.3.0.

### 1. Comprueba qué versión de Vite tienes instalada

```bash
npm ls vite
```

Si sale `vite@8.1.0`, estás en la versión afectada. Con pnpm, `pnpm why vite`.

### 2. Sube a 8.1.1 o posterior

```bash
npm install -D vite@^8.1.1
```

Si usas un framework que trae Vite como dependencia (Astro, SvelteKit, etc.), actualiza el framework o fija Vite con `overrides` (npm) o `pnpm.overrides` (pnpm) hasta que el framework suba de versión:

```json
{
  "overrides": {
    "vite": "^8.1.1"
  }
}
```

### 3. Verifica el módulo servido

Arranca `vite dev` y pide el archivo que falla. La línea del método ya no debe contener `__vite__injectQuery`:

```bash
curl -s http://localhost:5173/src/store.js | grep "async import"
```

Para un módulo de `node_modules`, busca la URL exacta en la pestaña Network del navegador y haz la misma comprobación.

## Troubleshooting

### Forzar otra versión de `es-module-lexer` con `overrides` no hace nada

En la prueba, `npm ls es-module-lexer` devuelve `(empty)` con Vite 8.1.0: Vite trae la librería empaquetada dentro de su `dist` y la declara solo en `devDependencies`. Un override no la reemplaza. La salida es actualizar Vite.

### No puedo actualizar Vite todavía

Según el issue, Vite 8.0.16 no tiene el bug porque usa la versión anterior de `es-module-lexer`. Fijar `vite@8.0.16` es una salida temporal, no probada aquí. También puedes renombrar el método si está en tu código. Si el método viene de una dependencia, eso no sirve.

### Otros errores de Vite 8 que parecen iguales

Si la página en blanco viene con `Element type is invalid` en lugar de `SyntaxError`, el problema es otro: imports de paquetes CommonJS con el nuevo bundler. Está explicado en [Element type is invalid en Vite 8](/blog/vite-8-element-type-is-invalid-commonjs/).
