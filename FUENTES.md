# Edición del 24 de diciembre de 2026

Esta edición usa una instantánea de las fuentes consultadas en esa fecha. Los rankings pueden cambiar. El top 1 de esta edición es [GRIEF](https://aredl.net/list/149992717), ID 149992717, también primero en [Pointercrate](https://pointercrate.com/demonlist/permalink/728/).

## Selección

Se consultaron las primeras 80 páginas de GDDL por número de valoraciones, 25 resultados por página, el itinerario GDDLP, las colecciones de GDDP y la lista de Pointercrate. El orden por popularidad de las votaciones se usó para encontrar candidatos con evidencia. La posición final se calcula aparte. Se priorizaron niveles clásicos en modo solo, con autor identificable, vídeo, cobertura de habilidad y pasos pequeños en la escala de dificultad.

La curaduría combina niveles específicos para mejorar una habilidad con pruebas de transferencia a varios modos. Las opiniones se basan en las votaciones de GDDL, las recomendaciones del equipo de jugadores de GDDP y los comentarios y etiquetas de AREDL. No se realizaron entrevistas personales.

| Tramo | Posiciones | Primer nivel | Salto inicial en UR |
|---|---:|---|---:|
| Easy | 1–25 | The Nightmare | — |
| Medium | 26–50 | Metamorphosis | 0,42 |
| Hard | 51–80 | Yttria | 0,42 |
| Insane | 81–115 | TENDO | 0,40 |
| Extreme | 116–200 | Acu | 0,66 |

La mayor diferencia entre dos posiciones consecutivas es de 1,76 UR. El tamaño real del salto depende del jugador. El recorrido incluye los 39 tiers y 167 niveles con respaldo de GDDP o GDDLP, de los que 132 figuran en tiers de GDDP. Los otros 33 permiten cubrir huecos, practicar habilidades concretas o representar la parte alta.

- **Aprendizaje inicial.** The Nightmare introduce nave y bola. Platinum Adventure y Shiver reutilizan esos controles mientras sube la carga de memoria. iS añade wave antes de los corredores más prolongados.
- **Especialización.** Jawbreaker de ZenthicAlpha precede a Nine Circles por menos de 0,03 en la media GDDL. Se mantiene el bloque de wave junto para practicar constancia antes de los duales. Magma Bound y Windy Landscape están casi empatados. Su orden cambia el foco de la araña rápida al vuelo preciso.
- **Entrada a Extreme.** The End y Acu quedan cerca en GDDL. Se comienza con timings, se alterna con memoria y resistencia, y se vuelve a wave y vuelo en Cataclysm. La aproximación a Bloodbath y Bloodlust retoma esas habilidades.
- **Élite.** Nueve niveles de la parte alta carecen de media y usan el valor por defecto de GDDL. Esto afecta a Voltage, Every End, BOOBAWAMBA, Tidal Wave, Amethyst, Thinking Space II, Society, Artemis 13 y GRIEF. Sus diferencias de posición vienen sobre todo de los rankings.

## Fuentes consultables

| Fuente | Datos y uso |
|---|---|
| [GD Demon Ladder](https://gdladder.com/) y [documentación OpenAPI enlazada por GDDL](https://registry.scalar.com/@gddemonladder/apis/gddl-api) | La dirección antigua [api/docs](https://gdladder.com/api/docs) devolvió 404. La documentación actual y la API de datos sí respondieron. |
| [Ejemplo de ficha JSON](https://gdladder.com/api/levels/13519) | ID, modo, nombre, cuenta publicadora, dificultad oficial informada por GDDL, rareza, duración, media, número de votos, disfrute y showcase. Se muestra el publicador de una colaboración. Los segundos se redondean. Para Artemis 13 se muestra el intervalo de Long documentado en AREDL. |
| [Votos de etiquetas](https://gdladder.com/api/levels/13519/tags), [diccionario](https://gdladder.com/api/tags) y [GDDLP](https://gdladder.com/api/packs/gddlp) | Se conserva el contador por etiqueta y el enfoque del itinerario de GDDL. GDDLP y GDDP se identifican por separado. |
| [GDDP](https://gddp.pro/list) y [equipo](https://gddp.pro/team) | Se consultaron los documentos públicos de [demons](https://firestore.googleapis.com/v1/projects/gd-demonprogression/databases/(default)/documents/demons?pageSize=1000) y [collections](https://firestore.googleapis.com/v1/projects/gd-demonprogression/databases/(default)/documents/collections?pageSize=1000) que usa el sitio. Se conservaron el tier publicado y los focos de entrenamiento por ID. |
| [AREDL](https://aredl.net/list) | La API directa devolvió 403. Se contrastaron las 85 posiciones de GDDL con las fichas públicas de AREDL por ID. Se revisaron los comentarios sobre los tramos difíciles y las etiquetas de juego. La posición histórica de Thanatophobia pertenece a Legacy y se excluye del orden de Extreme. |
| [Pointercrate](https://pointercrate.com/demonlist/) y [API](https://pointercrate.com/api/v2/demons/listed/?limit=100) | Se recorrieron las páginas de 100 resultados. Se cruzaron los IDs con la selección, conservando posición general, posición entre rated y enlace permanente para los 61 casos coincidentes. Las posiciones de Legacy son históricas. |
| [Noembed](https://noembed.com/) | Verificación de metadatos de 200 vídeos distintos mediante sus URLs de YouTube. Se guardaron título, canal e ID. La consulta directa a YouTube no estuvo disponible en este entorno. El vídeo original de Tartarus devolvía 404 y se sustituyó por el de Pointercrate. Los metadatos no garantizan la reproducción en todos los países ni verifican fotograma por fotograma el recorrido. |
| [Level Thumbnails](https://levelthumbs.prevter.me/terms) | Se usaron las miniaturas existentes de la API pública en tamaño small y Amethyst en tamaño medium para la cabecera. Cada imagen conserva su autor en la ficha y en [NOTICE.txt](public/NOTICE.txt). Se sirve una caché local sin modificar los archivos WebP. |

Los datos por ID están en [snapshot.json](src/snapshot.json). La URL de vídeo se forma con `https://www.youtube.com/watch?v=` y el campo `video`. Las páginas de nivel se obtienen añadiendo el ID a `https://gdladder.com/level/` o `https://aredl.net/list/`. Pointercrate usa su propio identificador `pcId` en el enlace permanente.

## Cómo interpretar Ultimate Rating

UR es una escala editorial de 0 a 100. No representa un porcentaje de éxito ni una dificultad oficial. El cálculo reproducible se encuentra en [model.js](src/model.js).

1. Se toma el valor continuo de GDDL. Si falta la media, se usa el tier por defecto indicado por la fuente y se identifica en la ficha. Se calcula el tier redondeando al entero más próximo, entre 1 y 39. La base combina un 95 % de valor continuo y un 5 % de tier.
2. Antes de Extreme se respeta la media ascendente. En Extreme se ordena por puesto AREDL, de la posición numérica mayor a la menor. La puntuación combina el 68 % de la posición AREDL interpolada, el 8 % del puesto rated de Pointercrate en lista activa y el 24 % de la base GDDL. Si falta un puesto activo se reutiliza la referencia AREDL. La interpolación usa puntos de anclaje editoriales explícitos. Su extremo superior, 40, es un parámetro de escala para alcanzar 100 UR, no un tier adicional de GDDL.
3. La base se multiplica por 2,5. Se añade un ajuste de 0,015 por unidad de carga en siete factores normalizados. Se usan precisión y densidad de clics, timings, presión al final, duración hasta 180 segundos, memoria, transiciones y variedad de modos. Las etiquetas se normalizan respecto de la más votada y se contrastan con las de AREDL. Cuando solo hay un intervalo se usa el límite inferior en el ajuste, sin publicarlo como duración exacta.
4. Si los datos de las fuentes discrepan, se suavizan las inversiones de puntuación mediante regresión isotónica y una separación mínima de 0,01 UR para mostrar el orden. Una diferencia pequeña puede invertirse según la especialidad del jugador. La comprobación de esta edición señala pasos superiores a 2 UR para revisión editorial.

Los cinco tramos previos al Top 150 se separan en los puestos AREDL 1500, 1100, 650, 350 y 150. Las etiquetas de los cinco tramos superiores corresponden a 76–150, 26–75, 11–25, 2–10 y 1. Los logros Top 150 y Top 10 son inclusivos.

## Habilidades y rutas

Se consideran las cinco etiquetas más votadas en GDDL que alcanzan al menos el 22 % del recuento de la primera. Las fichas muestran la cantidad de reacciones de la etiqueta, que es distinta del número de votos de dificultad. También se usan las recomendaciones de GDDP, GDDLP y AREDL. Nerve Control se agrupa con Consistency, Duals con Dual y Memorization con Memory.

La resistencia se estima a partir de 120 segundos. Si faltan enfoques, se sugieren constancia o timings como ejercicios y se etiquetan como estimaciones. Los consejos y los tramos difíciles son síntesis editoriales. La cobertura muestra cuántos niveles de cada grupo se han completado. Se recomiendan los primeros pendientes en los grupos con menor cobertura.

Las cuatro rutas de dominio filtran por habilidad. Balanced Progression escoge un representante por tier, ponderando disfrute y variedad. First Extreme Demon recorre tiers previos a Acu con preferencia por timings. Mobile Progression favorece niveles de 135 segundos o menos sin High CPS ni Duals entre sus tres primeras etiquetas, y termina en Acu. Son criterios de entrenamiento y no mediciones de latencia.

## Uso de las imágenes

La edición se ha preparado para un proyecto independiente de fans sin fines comerciales. Las miniaturas proceden del servicio de previsualizaciones aprobadas de Level Thumbnails. La autorización de uso de su API no transfiere la propiedad de las imágenes. Los autores conservan sus derechos. No se concede licencia para revenderlas, redistribuirlas como paquete de arte ni emplear el servicio con fines comerciales. Para otros usos hay que consultar a los titulares y al servicio.

El [logotipo de Geometry Dash](https://www.robtopgames.com/Images/GJ_logo_001.png) y [el cubo](https://www.robtopgames.com/Images/icon_200b.png) proceden del sitio de RobTop Games. La [estrella de perfil](https://gdbrowser.com/assets/star.png) y las cinco caras de dificultad Demon proceden de GDBrowser de GD Colon. Se usan los PNG originales y se citan sus direcciones en [NOTICE.txt](public/NOTICE.txt). RobTop Games AB conserva los derechos sobre los gráficos de Geometry Dash. Los iconos de interfaz y otras insignias proceden de Lucide y Game-icons.net. Las licencias de los iconos, componentes y tipografías están incluidas en la versión publicada.
