---
title: "pnpm self-update: Cannot use 'in' operator (integrity)"
description: "pnpm self-update o pnpm/action-setup fallan con Cannot use 'in' operator to search for 'integrity'. La versión culpable y cómo salir de ella."
slug: pnpm-self-update-cannot-use-in-operator-integrity
pubDate: 2026-12-09
tags: [pnpm, node]
draft: true # programado
---

```text
[ERROR] Cannot use 'in' operator to search for 'integrity' in undefined

pnpm: Cannot use 'in' operator to search for 'integrity' in undefined
    at createFullPkgId (file:///…/pnpm/dist/pnpm.mjs:155790:19)
    at lockfileToDepGraph (file:///…/pnpm/dist/pnpm.mjs:155739:20)
```

`pnpm self-update` se detiene con ese error, o un job de GitHub Actions con `pnpm/action-setup` empieza a fallar sin cambios en el repo. El culpable no es tu proyecto ni tu caché: es la versión **11.12.0** de pnpm.

## El problema

El [issue pnpm/pnpm#12959](https://github.com/pnpm/pnpm/issues/12959) acumuló decenas de reportes en julio de 2026, y cada uno culpaba a algo distinto: la caché, el lockfile global, el sistema operativo. El diagnóstico final del mantenedor, en el mismo issue:

- El paquete `pnpm` se publica con sus dependencias empaquetadas dentro de `dist/` y no debe declarar ninguna en `package.json`.
- La 11.12.0 se publicó por error declarando `node-gyp`, `@reflink/reflink` y `v8-compile-cache`.
- Al instalar esa versión como pnpm global, esas dependencias meten en el lockfile global una entrada con sufijo de *peer dependency* (`fdir@6.5.0(picomatch@4.0.5)`). El código que arma el lockfile no la encuentra, la entrada queda sin `resolution` y la instalación revienta al leer `integrity`.

Es decir, falla cualquier actualización **hacia** la 11.12.0, desde cualquier versión 11. La 11.12.0 fue `latest` durante unas 48 horas, del 11 al 13 de julio de 2026, y quien actualizó en ese intervalo la recibió.

En la prueba, en Windows con un `PNPM_HOME`, una store y una caché vacíos en un directorio temporal, se instaló pnpm 11.11.0 con npm y se pidió la versión exacta:

```text
$ pnpm self-update 11.12.0
Checking for updates...
Switching pnpm from v11.11.0 to v11.12.0...
../p11-home                              | [WARN] deprecated pnpm@11.12.0
../p11-home                              | [WARN] deprecated @pnpm/exe@11.12.0
[ERROR] Cannot use 'in' operator to search for 'integrity' in undefined
```

El fallo aparece con un entorno limpio, así que borrar cachés no lo arregla.

## La solución

Sal de la 11.12.0: elige cualquier otra versión de destino. El mantenedor marcó como rotas la 11.12.0 y la 11.13.0; la 11.13.1 fue la primera versión corregida.

### 1. Actualiza a una versión concreta que no sea la 11.12.0

```bash
pnpm self-update 11.13.1
```

En la prueba, en el mismo entorno donde acababa de fallar y sin borrar nada:

```text
Switching pnpm from v11.11.0 to v11.13.1...
Successfully updated pnpm to v11.13.1
```

Al escribir esto, la última de la línea 11 es la 11.29.0 (`npm view pnpm dist-tags`). La prueba se hizo con la 11.13.1, pero según el diagnóstico solo la 11.12.0 declaraba esas dependencias.

### 2. Busca qué está fijando la 11.12.0

Si el error vuelve, algo en el proyecto o en CI sigue pidiendo esa versión:

```bash
grep -rn "11.12.0" package.json .github/ .tool-versions 2>/dev/null
```

Los sitios habituales son el campo `packageManager`, `devEngines.packageManager` y el `version:` de `pnpm/action-setup` en el workflow.

```json
{
  "packageManager": "pnpm@11.13.1"
}
```

### 3. Comprueba la versión deprecada en el registro

npm muestra el aviso que dejó el equipo de pnpm:

```bash
npm view pnpm@11.12.0 deprecated
```

```text
This release is broken. Please upgrade to v11.13.1 or newer.
```

Y para la 11.13.0:

```text
This is a broken version. Please install pnpm v11.13.1 or newer
```

## Troubleshooting

### Borré `pnpm-lock.yaml` del directorio global y sigue fallando

La descripción del issue proponía borrar `~/.local/share/pnpm/pnpm-lock.yaml` (en Windows, `%LOCALAPPDATA%\pnpm\pnpm-lock.yaml`). El mantenedor corrigió después ese consejo: los datos defectuosos vienen del `package.json` de la 11.12.0 en el registro, no de tu equipo. En la prueba, el lockfile que dejó el fallo seguía ahí y la actualización a 11.13.1 funcionó sin tocarlo.

### Fijar `~11.11.0` en `devEngines` lo arregla

Según el mantenedor, funciona porque saca el destino de la 11.12.0, no porque el código de la 11.11.0 sea mejor: tiene el mismo bug latente, pero ninguna versión publicada lo activa. Es una salida válida, pero puedes subir directamente a una versión corregida.

### Con `@pnpm/exe` 11.13.0 no aparece el binario

Es otro problema que el mantenedor encontró al investigar este: los paquetes de plataforma de `@pnpm/exe` 11.12.0 y 11.13.0 se publicaron sin el ejecutable. También se arregla con la 11.13.1 o posterior.

### Después de actualizar, `pnpm install` falla en Docker

Si el cambio de versión hace fallar el lockfile en una imagen con `--frozen-lockfile`, ver [ERR_PNPM_OUTDATED_LOCKFILE](/blog/err-pnpm-outdated-lockfile-frozen-lockfile/). Si pnpm llega por corepack y falla con un error de firmas, ver [corepack: Cannot find matching keyid](/blog/corepack-cannot-find-matching-keyid/).
