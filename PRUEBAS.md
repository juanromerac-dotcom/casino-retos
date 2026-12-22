# Control de las 120 pruebas

Cada fila corresponde a un módulo implementado. Los recorridos automatizados ejecutan el motor en los tres niveles, por turnos y en sala. La vista de TV se renderiza con datos de espectador durante las apuestas y el reto. Las validaciones y votaciones están simuladas. El renderizado no mide la legibilidad en un televisor real.

Playwright ha probado el recorrido completo en Chromium con una muestra del catálogo. No se ha jugado manualmente cada prueba ni se ha comprobado cada una en iPhone, Android o Smart TV. En PROGRESO.md se indican las limitaciones comunes.

|N.º|Prueba implementada|Tipo|Un dispositivo|Móviles|TV|Comprobación pendiente|
|---|---|---|---|---|---|---|
|1|Pulsar cuando la pantalla cambie a verde.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|2|Pulsar únicamente cuando aparezca un color determinado.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|3|Realizar el mayor número de pulsaciones en 10 segundos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|4|Detener un cronómetro oculto en 10 segundos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|5|Detener un cronómetro visible exactamente en 7,50 segundos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|6|Pulsar números del 1 al 20 ordenadamente.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|7|Atrapar círculos que aparecen aleatoriamente.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|8|Pulsar únicamente los números pares.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|9|Reaccionar ante una figura determinada.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|10|Tocar el lado contrario al indicado por una flecha.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|11|Memorizar una secuencia numérica.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|12|Memorizar una secuencia de colores.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|13|Recordar una lista de palabras.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|14|Reproducir una secuencia en orden inverso.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|15|Memorizar posiciones de objetos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|16|Descubrir qué objeto ha desaparecido.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|17|Encontrar parejas de cartas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|18|Memorizar matrículas aleatorias.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|19|Memorizar cuadrículas iluminadas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|20|Recordar una historia y responder preguntas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|21|Preguntas de geografía.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|22|Preguntas de historia.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|23|Preguntas de ciencia.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|24|Preguntas de deportes.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|25|Preguntas de cine y series.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|26|Preguntas de música.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|27|Preguntas de automoción.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|28|Preguntas sobre España.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|29|Preguntas de animales y naturaleza.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|30|Verdadero o falso.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|31|Sumas y restas contrarreloj.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|32|Multiplicaciones.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|33|Divisiones exactas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|34|Completar series numéricas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|35|Descubrir el número que falta.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|36|Acertijos lógicos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|37|Ordenar números de menor a mayor.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|38|Identificar operaciones incorrectas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|39|Calcular porcentajes.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|40|Conseguir una cifra objetivo utilizando diferentes números y operaciones.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|41|Ordenar letras desordenadas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|42|Adivinar palabras sin vocales.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|43|Decir palabras que empiecen por una letra.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|44|Decir palabras que contengan una sílaba.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|45|Nombrar elementos de una categoría.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|46|Palabras encadenadas.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|47|Encontrar sinónimos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|48|Encontrar antónimos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|49|Adivinar palabras mediante definiciones.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|50|Formar la palabra más larga con nueve letras.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|51|Mantener una expresión seria sin reírse.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|52|Mantener el equilibrio sobre una pierna.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|53|Construir una torre de monedas.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|54|Encestar una bola de papel.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|55|Mantener una cuchara en equilibrio sobre un dedo.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|56|Voltear una botella parcialmente llena y dejarla de pie.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|57|Mantener un globo en el aire.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|58|Apilar vasos de plástico.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|59|Transportar una bola de papel sobre una cuchara.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|60|Lanzar una moneda intentando acercarla a una línea marcada sobre una mesa.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|61|Imitar a un famoso.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|62|Imitar a un amigo del grupo.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|63|Representar una película mediante mímica.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|64|Inventar un anuncio para un objeto absurdo.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|65|Improvisar una historia utilizando cinco palabras.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|66|Defender una opinión disparatada.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|67|Improvisar una canción.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|68|Hablar durante 30 segundos sin detenerse.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|69|Interpretar una situación con una emoción aleatoria.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|70|Conseguir que otro jugador se ría.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|71|Estimar la población de un país.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|72|Estimar la distancia entre dos ciudades.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|73|Adivinar el peso de un animal.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|74|Estimar el precio de un producto.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|75|Adivinar el año de estreno de una película.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|76|Adivinar la potencia de un coche.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|77|Estimar la altura de un edificio.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|78|Adivinar la duración de una canción.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|79|Estimar la cantidad de puntos que aparecen en pantalla.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|80|Adivinar la velocidad máxima de un animal.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|81|Encontrar el emoji diferente.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|82|Localizar un número oculto.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|83|Identificar el color real de una palabra.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|84|Encontrar diferencias entre dos imágenes.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|85|Contar figuras geométricas superpuestas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|86|Identificar una silueta.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|87|Adivinar una imagen que se revela progresivamente.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|88|Seguir una bola oculta entre varios vasos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|89|Encontrar la salida de un laberinto.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|90|Localizar una figura entre decenas de elementos.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|91|Piedra, papel o tijera al mejor de cinco.|Digital con rival|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|92|Tres en raya.|Digital con rival|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|93|Duelo de pulsaciones.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|94|Batalla de cálculo mental.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|95|Duelo de preguntas rápidas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|96|Batalla de palabras por categorías.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|97|Carrera de memoria.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|98|Duelo de precisión temporal.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|99|Conectar cuatro fichas del mismo color.|Digital con rival|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|100|Competición de puntería digital.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|101|Leer un trabalenguas sin equivocarse.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|102|Decir el abecedario al revés.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|103|Responder preguntas sin decir sí ni no.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|104|Mantener una conversación sin utilizar una vocal.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|105|Dibujar con los ojos cerrados.|Votación|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|106|Adivinar películas mediante emojis.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|107|Adivinar canciones tarareadas.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|108|Leer los labios de otro jugador.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|109|Describir objetos sin utilizar palabras prohibidas.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|110|Responder incorrectamente a preguntas sencillas sin repetir respuestas.|Validación manual|Simulado|Simulado|Renderizado|Revisar la dinámica con un grupo.|
|111|Elegir entre cinco cajas misteriosas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|112|Lanzar dados virtuales y decidir cuándo plantarse.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|113|Conseguir la puntuación más cercana a 21 sin pasarse.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|114|Elegir entre un premio seguro o uno aleatorio.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|115|Descubrir un código de cuatro cifras mediante pistas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|116|Seleccionar casillas de una cuadrícula con premios y trampas.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|117|Decidir entre compartir o traicionar a otro jugador.|Digital con rival|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|118|Realizar una subasta secreta de objetos virtuales.|Digital con rival|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|119|Elegir cartas intentando conseguir la mejor combinación.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
|120|Avanzar por un camino de casillas decidiendo cuándo asegurar los puntos acumulados.|Digital|Simulado|Simulado|Renderizado|Pendiente uso táctil en dispositivos reales.|
