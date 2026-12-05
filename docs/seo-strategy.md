# Estrategia de FotoFormato

Documento vivo de dirección de producto, posicionamiento y monetización. La dirección es **maleable**: puede evolucionar conforme mejore la UX o lleguen datos reales, siempre manteniendo coherencia entre lo que se construye en producto y cómo se capta demanda en Google.

## 1. Propuesta de valor

FotoFormato prepara una foto para subirla a otro sitio en **un solo paso** dentro del navegador: convierte el formato, ajusta el peso exacto y recorta/encuadra sin subir imágenes a ningún servidor, sin registro y sin devolver ZIPs innecesarios.

- **Ventaja práctica frente a iLoveIMG y similares:** evitar flujos multipaso y pesados (convertir HEIC en una herramienta, comprimir en otra, lidiar con anuncios intrusivos).
- **Ventaja estructural del negocio:** todo el procesamiento ocurre en el cliente (WASM / Canvas), por lo que el coste marginal de servidor es prácticamente **0 €**. Eso permite iterar sin presión de costes fijos.

## 2. Posicionamiento y adquisición

La adquisición inicial es orgánica en Google, empezando en español (España y LATAM):

- **Entrar por los flancos (long-tail), no de frente al inicio.** En búsquedas genéricas (`convertir heic a jpg`, `comprimir imagen`) compiten gigantes globales con años de autoridad. Las primeras visitas reales salen de necesidades concretas donde la competencia es más débil: límites exactos en KB/MB para formularios/trámites y destinos de perfil concretos.
- **Cero páginas clónicas o vacías.** Cada URL pública existe porque resuelve una intención verificada: abre el editor preparado para esa tarea concreta y añade texto breve realmente útil para ese caso.
- **El estado actual de competencia, indexación y backlog de URLs** vive en [docs/seo-research.md](seo-research.md) y se actualiza con datos verificables.

## 3. Coherencia UX ↔ SEO (guía flexible, no contrato rígido)

La UX y el código del editor pueden rehacerse con libertad para eliminar deuda técnica o probar enfoques mejores. Para que el trabajo de UX y el de SEO remen siempre en la misma dirección, conviene cuidar estas ideas al iterar:

1. **Una intención, una URL limpia.** Si el editor resuelve un problema concreto con búsqueda propia (p. ej. «comprimir a 200 KB» o «foto de perfil de LinkedIn»), merece su propia ruta con ese estado precargado.
2. **Base legible en el HTML inicial.** Sea cual sea la arquitectura de UI que se elija, cada página pública debería servir en el HTML inicial su `<title>`, `<meta description>`, `<link rel="canonical">`, `<h1>`, un bloque corto útil para esa intención y enlaces internos al resto de herramientas, además de reflejarse en `sitemap.xml`.
3. **Respetar rutas ya publicadas o redirigirlas.** Si una URL pública cambia de nombre o desaparece durante un refactor, dejar una redirección `301` para no perder indexación ni enlaces.
4. **La buena UX también es SEO.** En herramientas web, si una persona entra desde Google, resuelve su foto en segundos en el móvil y no vuelve atrás a probar otro resultado, Google recibe una señal positiva. Cuando una oportunidad SEO requiera una capacidad de UX que aún no existe (p. ej. modo «sin recortar con relleno» para WhatsApp), se construye primero la UX y luego se lanza la página.
5. **Medir el embudo.** Conservar la medición anónima del recorrido básico (`pageview` → `file_selected` → `export_ok` → `download_click`) para comprobar con hechos si un cambio de UX mejora la conversión.

## 4. Monetización

El enfoque inicial es conseguir indexación, tráfico orgánico y descargas recurrentes manteniendo gratis el uso base sin cuenta.

- **Primera vía a validar:** publicidad discreta cuando exista tráfico suficiente para medir su impacto real sin estropear la UX.
- **Referencia realista (español, utilidades):** RPM orientativo bajo (~1 €–3 € por cada 1.000 visitas). Antes de activar anuncios conviene tener una línea base limpia de conversión (`download_click / visitas`) y tiempo hasta descarga para verificar que los anuncios no rompen la experiencia.
- **Futuras opciones (solo si el tráfico y el uso lo justifican):** funciones de volumen/lote (batch) o expansión a inglés (`/en/...`) de las páginas que ya demuestren tracción en español.

## 5. Ritmo de trabajo y medición

No hace falta producir contenido masivo ni dedicar horas semanales a SEO. Basta un bucle ligero y constante:

1. **Adquisición (Google Search Console):** indexación, impresiones, clics, CTR y posición por consulta y página.
2. **Uso (Umami):** `download_click / pageview` por página y errores de decodificación/exportación (ver detalles y umbrales en [docs/telemetry.md](telemetry.md)).
3. **Validación real:** probar el flujo en un iPhone real (Safari + HEIC) y comprobar que el archivo descargado se acepta en el destino o formulario.
4. **Ciclo de revisión (cada 2–4 semanas o tras cambios relevantes):** revisar datos reales, actualizar [docs/seo-research.md](seo-research.md), ajustar títulos/intenciones donde haya impresiones con bajo CTR, mejorar la UX donde haya clics con pocas descargas, y abrir nuevas URLs solo cuando haya hueco verificado.

[Notas iniciales del producto (histórico)](../raw_initial_research.md)
