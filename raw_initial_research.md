Una web que devuelve una foto lista para subir a la plataforma que elijas, sin tener que pasar por varias herramientas para convertirla, recortarla o comprimirla.

# Problema

Al cambiar la foto de perfil, una imagen tomada con el móvil puede venir en HEIC, superar el peso máximo o no tener las dimensiones o la proporción que pide la plataforma.

# Cómo funcionaría

1. Eliges la plataforma y el uso de la imagen, por ejemplo, foto de perfil.

2. Subes la foto original, incluso si está en HEIC.

3. Descargas una versión con el formato admitido, la relación de aspecto y las dimensiones en píxeles correctas, y un peso por debajo del límite.

La promesa es que, en las plataformas compatibles, el archivo se pueda subir a la primera sin volver a convertirlo ni ajustarlo. Para cumplirla, habría que verificar la salida con los requisitos de cada plataforma y mantenerlos al día.

# Por decidir

- **Alojamiento y procesamiento:** valorar si alojar el servicio tú mismo.

- **Monetización:** abierta, sin modelo elegido.

## Nombre y posicionamiento en Google

**Decisión pendiente:** elegir el nombre del producto y cómo presentarlo para que lo encuentre el mayor número posible de personas que necesitan preparar una foto para subirla.

- **Qué busca la gente:** partir de la operación que la persona cree que necesita: «convertir HEIC a JPG», «convertir JPG a PNG», «compresor de imagen» o «hacer que mi imagen pese menos». Puede tener un destino en mente sin escribirlo en Google. Son consultas para validar, no demanda ya medida.

- **Dónde hay hueco:** competimos en esas búsquedas contra conversores y compresores genéricos. La diferencia es cumplir la tarea buscada y, si la persona va a subir la foto a algún sitio, ayudarle a prepararla para ese destino.

- **Nombre y páginas de entrada:** separar la marca del título de cada herramienta. Empezar por páginas que cumplen una operación concreta; las páginas por plataforma pueden complementar esa entrada, no sustituirla.

### Hipótesis de posicionamiento: entrar por la conversión, salir con la foto lista

La página «Convertir HEIC a JPG» convierte a JPG directamente. Si la persona indica que la foto es para GitHub, la herramienta también ajusta peso y dimensiones, permite revisar el encuadre y muestra dónde subirla. Pregunta opcional: «¿Dónde la vas a subir?». Quien solo quiere convertir puede descargar sin responder ni pasar por pasos extra.

**GitHub ilustra la diferencia entre el paso y el objetivo.** La persona busca «HEIC a JPG», no necesariamente «foto de perfil para GitHub». Convertir resuelve el formato; elegir GitHub permite comprobar también el peso y las dimensiones según sus [requisitos oficiales](https://docs.github.com/en/account-and-profile/reference/profile-reference#profile-picture-requirements).

**Primera prueba de adquisición:** elegir una consulta de conversión y otra de compresión. Revisar la competencia en español y comprobar si hay una búsqueda más específica que también encaje, como «convertir HEIC a JPG en iPhone». Probar la herramienta directamente en las páginas y medir por separado impresiones y clics orgánicos, descargas y uso de la guía por destino. Que la guía sea mejor no demuestra que podamos conseguir tráfico.

# Herramientas similares y qué queda por comprobar

**Primera conclusión:** el flujo ya existe en varias herramientas. Aceptar HEIC, redimensionar y comprimir en un solo sitio no basta para distinguir el producto. Esta revisión compara lo que documentan las herramientas; todavía no se han probado sus archivos en las plataformas de destino.

- [**My Botsy**](https://mybotsy.com/image-resizer) acepta HEIC, ofrece tamaños predefinidos y comprime a un máximo de KB en JPG o WebP. Su flujo documentado deja al usuario introducir el límite cuando la web de destino lo exige; si no logra alcanzarlo, sugiere reducir las dimensiones.

- [**Moob**](https://moob.app/tools/image-resizer) aplica automáticamente el límite en los ajustes que lo incluyen. Aun así, el usuario elige el formato: Moob le pide comprobar si el destino admite WebP y avisa de que no puede comprimir un PNG para que entre en el límite.

- [**PixelKit**](https://www.pixelkit.app/social-media-image-resizer/) es un competidor directo: acepta HEIC y combina formato, píxeles y peso máximo en varios ajustes. Un ejemplo de la diferencia entre ajuste y requisito: su configuración para la portada de LinkedIn exporta JPG de hasta 500 KB, mientras que [LinkedIn admite JPG o PNG y publica un límite de 8 MB](https://www.linkedin.com/help/linkedin/answer/a568217/add-or-change-the-background-photo-on-your-profile?lang=es). No impide subir el archivo, pero limita más de lo necesario y puede sacrificar calidad.

- [**SnapToKB**](https://snaptokb.com/) combina conversión HEIC, compresión y ajustes por destino, y puede exportar varias versiones en un ZIP. Advierte que, para acercarse a ciertos objetivos de peso con imágenes transparentes o PNG planos, puede cambiar a WebP o reducir las dimensiones. Queda por probar cómo se comporta cada ajuste cuando el destino exige conservar ambos.

## Qué probar antes de decidir

Comparar las herramientas desde un iPhone con una foto HEIC real, una foto pesada y un PNG transparente. Elegir dos destinos concretos, como foto de perfil de X y perfil o portada de LinkedIn. Anotar cuántos pasos requiere cada herramienta, si pide conocer el límite o elegir el formato, cómo encuadra la imagen y qué formato, píxeles y peso entrega. Contrastar la salida con la documentación oficial y verificar si el destino la acepta en un entorno de prueba autorizado.

La oportunidad que merece probarse no es «otro conversor», sino resolver un destino concreto desde el móvil sin que la persona tenga que conocer ningún requisito ni repetir el proceso. Si las alternativas ya lo hacen igual de bien, buscar un caso de uso específico antes de construir.
