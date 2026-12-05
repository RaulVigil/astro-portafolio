---
title: "pnpm 11: The configured global bin directory is not in PATH"
description: "Tras actualizar a pnpm 11, pnpm add -g y pnpm root -g fallan aunque PNPM_HOME esté en el PATH. Qué cambió y cómo ajustarlo en tu shell, Docker y CI."
slug: pnpm-global-bin-directory-not-in-path
pubDate: 2026-12-10
tags: [pnpm, node, docker]
draft: true # programado
---

```text
[ERROR] The configured global bin directory "/home/usuario/.local/share/pnpm/bin" is not in PATH
Run "pnpm setup" to update your shell configuration.
```

Ese error sale con `pnpm add -g`, `pnpm root -g` o `pnpm update -g` después de pasar de pnpm 10 a pnpm 11, aunque `PNPM_HOME` lleve años en tu `PATH`. Fíjate en el final de la ruta: `/bin`.

## El problema

pnpm 11 cambió dónde guarda los ejecutables globales. En pnpm 10, el directorio de binarios globales era `PNPM_HOME`. En pnpm 11 es `PNPM_HOME/bin`. Si tu `.bashrc`, tu perfil de PowerShell o tu `Dockerfile` añadían `PNPM_HOME` al `PATH` como pedía pnpm 10, el `PATH` ya no apunta al sitio correcto.

En la prueba, en Windows con un `PNPM_HOME` vacío en un directorio temporal, se ejecutó `pnpm root -g` con tres `PATH` distintos (rutas recortadas):

```text
### pnpm 10.34.9, PNPM_HOME en el PATH
C:\...\p10-home\global\5\node_modules

### pnpm 11.11.0, PNPM_HOME en el PATH (sin /bin)
[ERROR] The configured global bin directory "C:\...\p11-home\bin" is not in PATH
Run "pnpm setup" to update your shell configuration.

### pnpm 11.11.0, PNPM_HOME/bin en el PATH
C:\...\p11-home\global\v11
```

La misma configuración que funciona en pnpm 10 falla en pnpm 11. Con `PNPM_HOME/bin` en el `PATH`, `pnpm add -g cowsay` instaló el paquete y dejó `cowsay.CMD` dentro de `PNPM_HOME\bin`.

El propio pnpm 11 lo reconoce: su código incluye este aviso para cuando detecta la estructura antigua al actualizarse.

```text
Detected a pnpm v10 installation layout at PNPM_HOME. The pnpm shims at PNPM_HOME have been refreshed so the new version is active, but pnpm v11 expects bins in PNPM_HOME/bin. Run "pnpm setup" to migrate your PATH to the v11 layout.
```

Que esto sea un error y no una advertencia ya se discutió en [pnpm/pnpm#9333](https://github.com/pnpm/pnpm/issues/9333), de 2025. El reporte con pnpm 11 ([#12319](https://github.com/pnpm/pnpm/issues/12319)) se cerró como duplicado de ese issue, que también está cerrado, así que el comando sigue fallando.

## La solución

Añade `PNPM_HOME/bin` al `PATH`. Puedes hacerlo con `pnpm setup` o a mano.

### 1. Opción rápida: `pnpm setup`

```bash
pnpm setup
```

Según el código de pnpm 11, `setup` define `PNPM_HOME` y antepone `PNPM_HOME/bin` al `PATH` en la configuración de tu shell (en Windows, en las variables de entorno del usuario). Si ya tenías un `PNPM_HOME` definido, `pnpm setup --force` lo sobrescribe. Abre una terminal nueva para que tome el cambio.

### 2. Opción manual en Linux o macOS

Si `pnpm setup` no puede escribir tu configuración (NixOS, sistemas de solo lectura o dotfiles gestionados), edítala tú. Las rutas por defecto son `~/.local/share/pnpm` en Linux y `~/Library/pnpm` en macOS.

```bash
# ~/.bashrc o ~/.zshrc
export PNPM_HOME="$HOME/.local/share/pnpm"
case ":$PATH:" in
  *":$PNPM_HOME/bin:"*) ;;
  *) export PATH="$PNPM_HOME/bin:$PATH" ;;
esac
```

Puedes dejar también `PNPM_HOME` en el `PATH` mientras quede algún binario global instalado con pnpm 10.

### 3. Opción manual en Windows

La ruta por defecto es `%LOCALAPPDATA%\pnpm`. Desde PowerShell, para el usuario actual:

```powershell
# PowerShell
$pnpmHome = "$env:LOCALAPPDATA\pnpm"
[Environment]::SetEnvironmentVariable('PNPM_HOME', $pnpmHome, 'User')
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
[Environment]::SetEnvironmentVariable('Path', "$pnpmHome\bin;$userPath", 'User')
```

Cierra y abre la terminal (y VS Code, que hereda el entorno al arrancar).

### 4. En Docker y CI

Muchos `Dockerfile` copiaron la receta de pnpm 10:

```dockerfile
# Dockerfile (receta de pnpm 10)
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
```

Con pnpm 11 hay que apuntar a `bin`:

```dockerfile
# Dockerfile
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME/bin:$PATH"
```

## Troubleshooting

### `pnpm setup` falla con EACCES o EROFS

En el issue #12319 aparece con NixOS (`EROFS: read-only file system`) y con instalaciones de pnpm hechas por el gestor de paquetes del sistema (`EACCES`). `pnpm setup` no puede escribir la configuración del shell en esos casos: usa la opción manual del paso 2 en el archivo que tu sistema sí permite editar.

### Configuré `globalBinDir` y el error sigue mostrando la ruta por defecto

En el issue, un usuario ejecutó `pnpm config set --global globalBinDir /build-cache/pnpm/bin` en CI y el propio `config set` falló con el mensaje sobre `/root/.local/share/pnpm/bin`, la ruta por defecto. En CI suele ser más simple definir `PNPM_HOME` y el `PATH` como variables de entorno del job, como en el paso 4.

### `pnpm self-update` falla con otro error

Si al actualizar pnpm aparece `Cannot use 'in' operator to search for 'integrity' in undefined`, es un problema distinto, de la versión 11.12.0: está explicado en [pnpm self-update: Cannot use 'in' operator](/blog/pnpm-self-update-cannot-use-in-operator-integrity/). Para otros errores de pnpm en Docker, ver [ERR_PNPM_IGNORED_BUILDS](/blog/err-pnpm-ignored-builds-docker/) y [corepack: Cannot find matching keyid](/blog/corepack-cannot-find-matching-keyid/).
