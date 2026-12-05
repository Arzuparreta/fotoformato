# Estrategia de FotoFormato

## Posicionamiento

FotoFormato prepara una foto para subirla. Convierte el formato, ajusta el peso y encuadra la imagen en una sola exportación. La persona descarga el archivo listo desde el navegador, sin enviar la foto a un servidor ni crear una cuenta. El objetivo es que pueda subirlo a la primera y vuelva a usar FotoFormato la próxima vez.

La adquisición empieza en Google, en español, con dos tipos de búsqueda. Quien conoce el requisito busca «convertir HEIC a JPG» o «comprimir una imagen a menos de 1 MB». Quien conoce el destino busca «ajustar foto para el perfil de GitHub» o «ajustar foto para perfil de WhatsApp». Cada página abre el editor con la tarea preparada. La comodidad se mide desde que se elige la foto hasta que se guarda un archivo que cumple el requisito.

## Monetización

El lanzamiento se centra en posicionar las herramientas gratuitas, conseguir descargas y comprobar que la gente vuelve. Convertir, comprimir y ajustar una foto seguirá disponible gratis y sin cuenta.

La primera vía de ingresos que evaluaremos es la publicidad discreta cuando el tráfico sea suficiente para medir su efecto. Empezaremos con una referencia de uso sin anuncios. En la prueba, la publicidad quedará fuera del recorrido de selección, preparación y descarga. Compararemos el ingreso por mil páginas vistas con el porcentaje de visitas que acaba en descarga, el tiempo hasta guardar la foto y el uso recurrente. La mantendremos si aporta ingresos y el editor sigue funcionando igual de bien para quien llega desde Google.

## Páginas de entrada

| Página | Búsqueda que resuelve | Qué ofrece |
| --- | --- | --- |
| `/heic-a-jpg/` | «convertir HEIC a JPG», «convertir HEIC a JPG desde iPhone» | JPG con peso máximo opcional. Se convierte y ajusta en la misma exportación. |
| `/comprimir-imagen/` | «comprimir imagen», «comprimir foto a menos de 1 MB» | Límite en KB o MB, acceso «Menos de 1 MB» y formato y peso del archivo antes de descargar. |
| `/foto-perfil/github/` | «foto de perfil para GitHub», «ajustar foto para GitHub» | Recorte cuadrado con guía circular y salida dentro de los requisitos de GitHub. |

La portada enlaza a las tres tareas. Cada página tiene su propio título, encabezado y URL canónica e incluye el editor en el HTML inicial. El ajuste de 1 MB vive en el compresor general. Una página independiente tendría sentido si las consultas y los resultados de Google muestran una intención distinta. WhatsApp es el siguiente destino que merece validarse porque aparecen búsquedas de foto completa sin recortar. Esa página necesita ofrecer encuadre con relleno.

## Qué sabemos

- La muestra de Google Autocomplete del 5 de diciembre de 2026 encontró búsquedas de HEIC, límites de peso y fotos de perfil en España y México. En ambos mercados aparecieron variantes de «comprimir imagen a 1 MB» y «ajustar foto para perfil de WhatsApp». Quedan por medir los volúmenes y las posiciones móviles en Google. [Google Autocomplete](https://support.google.com/websearch/answer/7368877?hl=es)
- iLoveIMG permite encadenar la conversión y la compresión y elige el peso final automáticamente. FreeConvert y herramientas locales como OneClick Convert también permiten indicar un límite en la misma conversión. FotoFormato compite haciendo visible ese ajuste y abriendo cada página con lo que la persona ya ha buscado. [iLoveIMG](https://www.iloveimg.com/es/convertir-a-jpg/heic-a-jpg) · [FreeConvert](https://www.freeconvert.com/es/heic-to-jpg) · [OneClick Convert](https://oneclickconvert.app/es/heic-to-jpg)
- Una prueba de escritorio con el mismo HEIC sintético produjo un JPG inferior a 1 MB en FotoFormato e iLoveIMG. FotoFormato permitió fijar el límite antes de exportar. El ajuste de GitHub produjo un JPG de 500 × 500 px y 49.154 bytes. Queda por comprobar el guardado en un iPhone real y la aceptación del archivo en GitHub. [Requisitos de GitHub](https://docs.github.com/en/account-and-profile/reference/profile-reference#profile-picture-requirements)

## Cómo medimos si funciona

1. **Adquisición.** Usar Search Console para comprobar la indexación y seguir impresiones y clics sin marca por página, consulta, país y dispositivo. Empezar por España y México. [Informe de rendimiento](https://support.google.com/webmasters/answer/7576553?hl=es)
2. **Uso.** Medir selección de archivo, exportación correcta y clic de descarga por página. Comparar el porcentaje de visitas que llega a descargar y el tiempo que tarda. Guardar métricas agregadas y mantener las fotos y los nombres de archivo fuera de la analítica.
3. **Resultado.** En Safari de iPhone, preparar un HEIC para un formulario con límite de peso y para GitHub. Comprobar formato, peso, encuadre y si el archivo se acepta. El clic de descarga mide el uso del editor. La prueba en el destino mide si el archivo resuelve la tarea.
4. **Prioridad.** Revisar estos datos antes de crear más páginas o probar anuncios. Si hay impresiones y pocos clics, revisar el título y la intención. Si hay clics y pocas descargas, comprobar el flujo móvil. Si un problema distinto atrae búsquedas y el editor lo resuelve, darle una página propia.

[Notas iniciales del producto (histórico)](../raw_initial_research.md)
