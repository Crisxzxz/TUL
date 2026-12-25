# THE ULTIMATE LIST

*From your first demon to the impossible.*

Aplicación estática bilingüe de progresión para Geometry Dash. La primera edición incluye 200 demons clásicos, desde The Nightmare hasta GRIEF. Funciona sin cuenta, servidor de datos ni claves de API. El código usa React, Vite y TanStack Virtual.

## Probar en local

Se recomienda Node.js 24 con npm. Desde la carpeta que contiene este archivo, ejecuta en una terminal

```sh
npm ci
npm run dev
```

Abre la dirección HTTP local que imprime Vite. Para generar la versión optimizada y probarla en local usa

```sh
npm run build
npm run preview
```

La compilación valida el catálogo y escribe los archivos de publicación en `dist/`. La versión estática se entrega también en un ZIP aparte. Para verla sin instalar Node, descomprímela, abre una terminal en la carpeta donde está `index.html` y ejecuta

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Entra en [localhost](http://127.0.0.1:4173/). Los módulos de JavaScript necesitan que sirvas la carpeta por HTTP o HTTPS. El portapapeles funciona mejor en localhost o HTTPS.

## Publicar

El repositorio [Crisxzxz/TUL](https://github.com/Crisxzxz/TUL) usa `main` para el código y `gh-pages` para la web estática. Para publicar desde la rama, selecciona **Settings → Pages → Deploy from a branch → gh-pages → / (root)**. Si actualizas los datos o el diseño, vuelve a compilar y sustituye el contenido de la rama `gh-pages` con la nueva versión de `dist/`.

- **GitHub Pages con el ZIP estático.** Extrae el contenido del ZIP de publicación en la raíz de la rama que vayas a servir. Deben quedar juntos `index.html`, `assets/`, `cache/`, `gd/`, `amethyst.webp`, `NOTICE.txt` y `.nojekyll`. En **Settings → Pages → Deploy from a branch** elige la rama y la carpeta raíz.
- **Publicación automática opcional con GitHub Actions.** Copia la plantilla `.github/pages.yml` a `.github/workflows/pages.yml` en el repositorio de código fuente. En **Settings → Pages** selecciona **GitHub Actions**. Lanza **Publish The Ultimate List** desde Actions o actualiza la rama `main`. El flujo comprueba los datos antes de publicar.
- **Otro proveedor estático.** Sirve el contenido de `dist/` tal cual. Las referencias son relativas y funcionan en una subcarpeta.

El proyecto está preparado para uso de fans sin fines comerciales. Consulta [las fuentes y condiciones](FUENTES.md) y conserva los créditos.

## Uso

- **EN** alterna entre inglés y español. Los nombres de los niveles, logros, modos y dificultades conservan la nomenclatura de la comunidad.
- Usa **/** para buscar por nombre, creador, ID o número con almohadilla, por ejemplo `#116`. Los filtros admiten tier, habilidad, estado, tramo de Extreme y favoritos.
- Pulsa la tarjeta para abrir la ficha. La cinta guarda el nivel. El círculo de la tarjeta permite marcarlo como completado. Usa la ficha para registrar intentos, porcentaje, fecha y estado. Al introducir 100 % se completa el nivel automáticamente. La fecha se puede corregir después de completarlo.
- En **Ajustes** puedes activar el modo secuencial y reducir los efectos. El modo secuencial permite ver cualquier ficha, pero solo deja anotar progreso nuevo en el primer nivel pendiente de la ruta principal. Desactívalo para practicar libremente.
- En **Panel** puedes marcar objetivos, revisar tu historial y comprobar el mejor UR acumulado tras tus últimos 30 niveles. Los niveles completados el mismo día se ordenan por posición. Se ganan 50 XP más 10 por tier al completar un demon, 100 XP por insignia y un nivel de jugador cada 500 XP. Los logros y XP se recalculan al cambiar un registro.
- El árbol de habilidades mide cobertura. Las siete rutas comparten los mismos registros. La ruta para móvil es una propuesta de entrenamiento, sin garantía de rendimiento en un dispositivo concreto.

## Guardado y privacidad

Los datos se guardan en `localStorage`, clave `tul.progress.v1`, bajo el ID permanente del nivel. Los cambios se sincronizan entre pestañas del mismo origen. No se envían registros a un servidor. El navegador, el perfil, el modo privado, el protocolo, el dominio y el puerto afectan a la disponibilidad del guardado.

Usa **Ajustes → Exportar JSON** antes de borrar datos o de cambiar de dispositivo o de URL. En la nueva dirección, usa **Importar** y confirma la restauración. La copia incluye intentos, estados, objetivos, favoritos y preferencias. La restauración sustituye esos datos. Un archivo incompatible se rechaza antes de escribir.

## Actualizar la edición

La web lee una instantánea local para que una caída de las fuentes no interrumpa la lista. Para actualizar dificultad y puestos usa Python 3.10 o posterior, curl y Node instalados, con acceso a Internet. El proceso tarda varios minutos porque limita la frecuencia de consultas.

```sh
npm run refresh
npm run build
```

El actualizador contrasta GDDL, las páginas públicas de AREDL y la API de Pointercrate. Prepara una copia temporal, vuelve a ejecutar la validación y solo entonces reemplaza la instantánea. Añade la fecha y el resumen de cambios. Si la red falla, hay discrepancias entre fuentes, cambia el Top 1 fuera de la selección o dejan de cumplirse las comprobaciones de edición, se mantiene la versión anterior. Revisa cualquier cambio de selección manualmente y vuelve a publicar la compilación.

La actualización mantiene los 200 IDs. Las notas y los créditos siguen ligados al ID. Los vídeos, las etiquetas de habilidades, las colecciones de GDDP y las miniaturas corresponden a la edición curada. Revísalos por separado al cambiar la selección. Comprueba también las referencias a niveles vecinos en `src/milestones.js`.

## Verificación

```sh
npm run build
npx playwright install chromium firefox
npm test
python3 scripts/check-links.py
```

Las pruebas de navegador requieren Python 3 para servir la compilación en el puerto 4217. Puedes definir `CHROME_PATH` para usar un ejecutable local de Chrome o Chromium. La prueba de enlaces es independiente y necesita conexión. Revisa las páginas de GDDL, AREDL y Pointercrate y consulta los metadatos de los vídeos sin descargar su contenido. Un cambio de título también se señala para revisión.

## Archivos principales

| Archivo | Contenido |
|---|---|
| [FUENTES.md](FUENTES.md) | Investigación, criterios de selección, límites y escala UR |
| [src/snapshot.json](src/snapshot.json) | Datos, votos, posiciones, vídeos y créditos de cada ID |
| [src/model.js](src/model.js) | Orden, escala, rutas, estadísticas y validación de progreso |
| [src/notes.json](src/notes.json) | 200 notas bilingües de práctica |
| [src/milestones.js](src/milestones.js) | Justificación de los hitos principales |
| [scripts/refresh.py](scripts/refresh.py) | Actualización con verificación antes del reemplazo |
| [public/NOTICE.txt](public/NOTICE.txt) | Créditos de las imágenes existentes, iconos, tipografías y código de terceros |
