# Cobertura cambiaria en el Perú

Sitio interactivo de la investigación «Efectividad teórica de la cobertura cambiaria con forwards para una importadora peruana, 2015–2025». Huaricallo Ccari Kevin Alex, Facultad de Economía de la Universidad Nacional del Centro del Perú.

## Abrir la página

Extrae todo el ZIP a una carpeta. En Windows, haz doble clic en **ABRIR_PAGINA.bat**. También puedes abrir **dist/index.html** en un navegador moderno. Los gráficos, contratos, capítulos y archivos descargables están incluidos. Solo los enlaces externos al BCRP y a las revistas necesitan internet.

En **Estudio**, elige cualquiera de las ocho tarjetas de la rueda. Usa los controles de capítulo para avanzar o retroceder y **Todas las partes** para volver al índice circular. Cada capítulo incluye un acceso al PDF en sus páginas de origen.

## Editar con VS Code

Abre en VS Code la carpeta que contiene este README y package.json. Con Node.js 22 o 24 y npm, ejecuta:

```powershell
npm ci
npm run dev
```

Abre la dirección local que indique Vite. Para generar una nueva versión ejecuta `npm run build`. La salida se escribe en `dist/`. El frontal usa React 18, Recharts 2, Vite 6 y CSS. Las distribuciones de producción de Recharts y PropTypes están en `vendor/` y Vite las carga desde ahí.

| Contenido | Ubicación |
|---|---|
| Navegación, portada y estilos comunes | src/main.jsx, src/Home.jsx, src/site.css |
| Explorador de contratos | src/Contracts.jsx y src/contracts.css |
| Series de mercado y cinco tablas de resultados | src/Market.jsx y src/market.css |
| Lectura del artículo, anexos y bibliografía | src/Study.jsx, src/ChapterWheel.jsx, src/wheel.css, src/study.css y src/article.json |
| Datos preparados para React | src/data.json |
| Artículo, informe gráfico, datos y diccionario | public/archivos/ |
| Versión lista para abrir o subir | dist/ |

## Publicar en GitHub Pages

Coloca el **contenido** de `dist/` en la raíz de la rama que usarás para publicar, por ejemplo `gh-pages`. Debe quedar `index.html` junto a `assets/` y `archivos/`. En el repositorio abre **Settings → Pages → Deploy from a branch**, selecciona esa rama y **/(root)**. Los enlaces de capítulo usan `#/` para que se puedan compartir y recargar desde la subcarpeta del repositorio.

## Reproducir las cifras

La base distribuida representa el corte 2015–2025. Para contrastar el CSV de operaciones, los resultados publicados y las filas que usa la web, ejecuta `python scripts/verificar_datos.py` desde la carpeta del proyecto. Para volver a importar exactamente las salidas del proyecto financiero original puedes ejecutar:

```powershell
python scripts/preparar_datos.py "D:\Alex Finanzas\Cobertura_Cambiaria_2024200502H"
python scripts/verificar_datos.py
npm run build
```

El artículo y los textos por capítulos representan la edición adjunta. Si cambia el período o el escenario, revisa también sus tablas y conclusiones antes de distribuir una edición nueva.

## Fuentes del software gráfico

Recharts 2.15.4 proviene de la distribución UMD oficial de npm y PropTypes 15.8.1 de la compilación de producción de su paquete. Se conservan localmente para que la página funcione sin conexión. Los avisos distribuidos se encuentran en `public/licencias/`.

