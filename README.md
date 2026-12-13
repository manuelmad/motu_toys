# El Archivo de Eternia

Inventario de la colección clásica de Masters of the Universe (1982–1988).

## Ejecutar localmente

Abre el directorio del proyecto en una terminal y ejecuta:

```sh
python -m http.server 8000
```

Después visita `http://localhost:8000`. La app carga los registros desde
`src/database.json`; para marcar una pieza como conseguida, cambia su valor
`Owned` de `"No"` a `"Yes"`.

Los registros están organizados por wave, año y categoría. Las imágenes de la
wave 1 usan los archivos locales de `imgs/1`; para las waves 2–7, que no tienen
archivos de imagen locales en este proyecto, se usan las imágenes enlazadas en
las guías de referencia. Cada ficha enlaza la guía usada como fuente. `Notes`
contiene recordatorios breves para revisar el estado de las piezas, en lugar de
reproducir literalmente las descripciones narrativas de las guías.
