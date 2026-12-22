# Fuentes y atribuciones del juego

Los bancos distribuidos se encuentran en supabase/functions/_shared/content. Durante el juego no se consulta ninguna de estas fuentes. Los textos de las preguntas, opciones y pistas son una adaptación al juego. Los datos se han seleccionado de las fuentes indicadas o se han calculado a partir de ellas. El control de formato no verifica por sí solo cada hecho histórico. No se deben interpretar los valores redondeados como mediciones exactas.

## Cultura y estimaciones

- **Población de 2023**. [Banco Mundial, SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL), dividida por un millón y redondeada a dos decimales. [Catálogo de países y coordenadas](https://api.worldbank.org/v2/country?per_page=300&format=json). Se calcula la distancia de círculo máximo entre las coordenadas de las capitales con radio medio de 6.371 km, redondeada al kilómetro. No es una distancia por carretera. Datos del Banco Mundial bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), con las condiciones del proveedor indicadas en su ficha.
- **Geografía**. [World Countries de mledoze y colaboradores](https://github.com/mledoze/countries), nombres de regiones y monedas en español de Intl.DisplayNames. Capitales, fronteras y áreas como referencia. Las preguntas con banderas necesitan que el sistema muestre banderas Unicode.
- **Premios**. [Nobel Prize API](https://api.nobelprize.org/2.1/laureates?limit=1000), Nobel Prize Outreach. Nombres de laureados, disciplinas y fechas hasta 2024. «Nobel de Economía» es la denominación habitual del premio del Banco de Suecia en memoria de Alfred Nobel.
- **Fútbol**. [The Fjelstul World Cup Database, J. Fjelstul](https://github.com/jfjelstul/worldcup), torneos y premios individuales de los archivos tournaments y award_winners. Se incluyen copas del mundo masculinas y femeninas.
- **Automoción**. Datos históricos de [Jolpica F1 / Ergast](https://github.com/jolpica/jolpica-f1), circuitos, nacionalidades deportivas de pilotos y constructores. [Coche del Año en Europa](https://es.wikipedia.org/wiki/Coche_del_A%C3%B1o_en_Europa) y [Campeonato Mundial de Rally](https://es.wikipedia.org/wiki/Campeonato_Mundial_de_Rally). Se preguntan años y modelos concretos.
- **Cine**. [Vega Datasets, movies.json](https://github.com/vega/vega-datasets/blob/main/data/movies.json). Fechas del campo Release Date y créditos de dirección, con títulos originales para identificar las películas. Algunas fechas difieren del estreno en España. En las rondas de emojis se usan títulos conocidos en España.
- **Ciencia, música y España**. Tabla de [elementos químicos](https://es.wikipedia.org/wiki/Anexo:Elementos_qu%C3%ADmicos), [provincias de España](https://es.wikipedia.org/wiki/Provincias_de_Espa%C3%B1a) y [ganadores de Eurovisión](https://es.wikipedia.org/wiki/Anexo:Ganadores_del_Festival_de_la_Canci%C3%B3n_de_Eurovisi%C3%B3n). Wikipedia en español, autores en el historial de cada artículo, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Extracción de hechos y adaptación a preguntas. Mantén esta atribución y la misma licencia para el material adaptado.
- **Otros valores de estimación**. INE, Censo anual de población 2024. Apple España, anuncio del iPhone 15 del 12 de septiembre de 2023. CUPRA, ficha Formentor VZ5 de 2021. CTBUH, The Skyscraper Center, Burj Khalifa. EMI, A Night at the Opera. Universal Pictures, Jurassic Park. Guinness World Records, Heaviest animal. National Geographic, carrera de la gueparda Sarah de 2012. En cada pregunta se incluye la referencia corta que se muestra al resolver.

## Lengua y creatividad

La selección de 2.400 palabras procede de los listados de frecuencia y categorías gramaticales de [Langle, paquete @langle/es](https://www.npmjs.com/package/@langle/es), filtrados por frecuencia, forma y longitud. La selección derivada se comparte con [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). En [FUENTES-PALABRAS.md](FUENTES-PALABRAS.md) se conserva la atribución original con los autores del Wikcionario, FrequencyWords, Leipzig y los demás recursos del paquete. No se utilizan sus definiciones automáticas.

Las tarjetas y relatos son ficción para el juego. Los trabalenguas y acertijos combinan redacción propia, formas tradicionales y problemas lógicos habituales. Los títulos de cine son pistas textuales. El banco de mímica y el de emojis comparten títulos.

## Presentación

Se han creado ilustraciones originales para esta entrega y se han optimizado en WebP. Los efectos y la música se sintetizan con Web Audio. Outfit y Barlow Condensed se distribuyen bajo la SIL Open Font License. Consulta public/licencias para las fuentes y bibliotecas de interfaz. Conserva los avisos de licencia si redistribuyes los archivos.
