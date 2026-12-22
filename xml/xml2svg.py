"""
Genera un archivo SVG con el perfil de altimetría de una etapa
a partir del archivo etapaEsquema.xml.

El programa utiliza expresiones XPath para obtener los puntos
de la etapa y está completamente orientado a objetos.
"""

import xml.etree.ElementTree as ET


class Svg(object):
    """
    Genera archivos SVG con líneas, polilíneas y textos.
    """

    def __init__(self, width, height):
        """
        Crea el elemento raíz SVG.
        """
        self.raiz = ET.Element(
            'svg',
            xmlns="http://www.w3.org/2000/svg",
            version="2.0",
            width=str(width),
            height=str(height)
        )

    def addLine(self, x1, y1, x2, y2, stroke, strokeWidth):
        """
        Añade una línea al SVG.
        """
        ET.SubElement(
            self.raiz,
            'line',
            x1=str(x1),
            y1=str(y1),
            x2=str(x2),
            y2=str(y2),
            stroke=stroke,
            stroke_width=str(strokeWidth)
        )

    def addPolyline(self, points, stroke, strokeWidth, fill):
        """
        Añade una polilínea al SVG.
        """
        ET.SubElement(
            self.raiz,
            'polyline',
            points=points,
            stroke=stroke,
            stroke_width=str(strokeWidth),
            fill=fill
        )
    def addCircle(self, cx, cy, r, fill):
        """
        Añade un círculo al SVG.
        """
        ET.SubElement(
            self.raiz,
            'circle',
            cx=str(cx),
            cy=str(cy),
            r=str(r),
            fill=fill
        )

    def addText(self, texto, x, y, fontFamily, fontSize, style):
        """
        Añade un texto al SVG.
        """
        ET.SubElement(
            self.raiz,
            'text',
            x=str(x),
            y=str(y),
            font_family=fontFamily,
            font_size=str(fontSize),
            style=style
        ).text = texto

    def escribir(self, nombreArchivoSVG):
        """
        Escribe el archivo SVG.
        """
        arbol = ET.ElementTree(self.raiz)

        ET.indent(arbol)

        arbol.write(
            nombreArchivoSVG,
            encoding='utf-8',
            xml_declaration=True
        )


class EtapaXML(object):
    """
    Lee la información de los puntos de la etapa desde XML.
    """

    def __init__(self, nombreArchivo):
        """
        Carga el archivo XML y define el espacio de nombres.
        """
        self.arbol = ET.parse(nombreArchivo)
        self.raiz = self.arbol.getroot()

        self.namespace = {
            'etapa': 'http://www.uniovi.es'
        }

    def obtenerPuntos(self):
        """
        Obtiene mediante XPath todos los elementos punto.

        Se obtiene:
        - distanciaDesdeSalida
        - altitud
        - nombre, si existe
        """

        puntos = []

        # Expresión XPath.
        # .// es la forma compatible con ElementTree para
        # seleccionar todos los descendientes punto.
        nodos = self.raiz.findall(
            './/etapa:punto',
            self.namespace
        )

        for nodo in nodos:

            distancia = nodo.find(
                'etapa:distanciaDesdeSalida',
                self.namespace
            )

            altitud = nodo.find(
                'etapa:coordenadas/etapa:altitud',
                self.namespace
            )

            if distancia is not None and altitud is not None:

                nombre = nodo.get('nombre')

                puntos.append({
                    'distancia': float(distancia.text),
                    'altitud': float(altitud.text),
                    'nombre': nombre
                })

        return puntos


class GeneradorAltimetria(object):
    """
    Genera el perfil de altimetría de la etapa.
    """

    def __init__(self, archivoXML, archivoSVG):
        """
        Inicializa el generador.
        """
        self.archivoXML = archivoXML
        self.archivoSVG = archivoSVG

        self.ancho = 1200
        self.alto = 700

        # Márgenes para dejar espacio a los ejes y textos.
        self.margenIzquierdo = 100
        self.margenDerecho = 50
        self.margenSuperior = 50
        self.margenInferior = 100

        self.etapa = EtapaXML(archivoXML)

        self.svg = Svg(
            self.ancho,
            self.alto
        )

    def calcularEscalas(self, puntos):
        """
        Calcula los valores necesarios para transformar
        distancia y altitud a coordenadas SVG.
        """

        self.distanciaMinima = min(
            punto['distancia'] for punto in puntos
        )

        self.distanciaMaxima = max(
            punto['distancia'] for punto in puntos
        )

        self.altitudMinima = min(
            punto['altitud'] for punto in puntos
        )

        self.altitudMaxima = max(
            punto['altitud'] for punto in puntos
        )

        self.anchoGrafico = (
            self.ancho
            - self.margenIzquierdo
            - self.margenDerecho
        )

        self.altoGrafico = (
            self.alto
            - self.margenSuperior
            - self.margenInferior
        )

    def convertirX(self, distancia):
        """
        Convierte una distancia en kilómetros a una coordenada X.
        """

        if self.distanciaMaxima == self.distanciaMinima:
            return self.margenIzquierdo

        proporcion = (
            (distancia - self.distanciaMinima)
            / (self.distanciaMaxima - self.distanciaMinima)
        )

        return (
            self.margenIzquierdo
            + proporcion * self.anchoGrafico
        )

    def convertirY(self, altitud):
        """
        Convierte una altitud en metros a una coordenada Y.

        En SVG el eje Y crece hacia abajo, por lo que hay
        que invertir la coordenada.
        """

        if self.altitudMaxima == self.altitudMinima:
            return (
                self.margenSuperior
                + self.altoGrafico / 2
            )

        proporcion = (
            (altitud - self.altitudMinima)
            / (self.altitudMaxima - self.altitudMinima)
        )

        return (
            self.margenSuperior
            + self.altoGrafico
            - proporcion * self.altoGrafico
        )

    def generarEjes(self):
        """
        Genera los ejes X e Y.
        """

        xInicio = self.margenIzquierdo
        yInicio = self.margenSuperior

        xFin = (
            self.ancho
            - self.margenDerecho
        )

        yFin = (
            self.alto
            - self.margenInferior
        )

        # Eje X
        self.svg.addLine(
            xInicio,
            yFin,
            xFin,
            yFin,
            'black',
            2
        )

        # Eje Y
        self.svg.addLine(
            xInicio,
            yInicio,
            xInicio,
            yFin,
            'black',
            2
        )

        # Nombre eje X
        self.svg.addText(
            'Distancia desde la salida (km)',
            (xInicio + xFin) / 2 - 100,
            self.alto - 30,
            'Arial',
            16,
            'text-anchor: middle'
        )

        # Nombre eje Y
        self.svg.addText(
            'Altitud (m)',
            25,
            (yInicio + yFin) / 2,
            'Arial',
            16,
            'transform: rotate(-90 25 '
            + str((yInicio + yFin) / 2)
            + ')'
        )

    def generarMarcasEjeX(self, puntos):
        """
        Genera algunas marcas sobre el eje X.
        """

        xInicio = self.margenIzquierdo
        y = self.alto - self.margenInferior

        xFin = self.ancho - self.margenDerecho

        numeroMarcas = 10

        for i in range(numeroMarcas + 1):

            proporcion = i / numeroMarcas

            distancia = (
                self.distanciaMinima
                + proporcion
                * (
                    self.distanciaMaxima
                    - self.distanciaMinima
                )
            )

            x = xInicio + proporcion * (xFin - xInicio)

            # Pequeña marca vertical
            self.svg.addLine(
                x,
                y,
                x,
                y + 5,
                'black',
                1
            )

            # Texto de la distancia
            self.svg.addText(
                f'{distancia:.1f}',
                x,
                y + 25,
                'Arial',
                12,
                'text-anchor: middle'
            )

    def generarMarcasEjeY(self):
        """
        Genera marcas y valores sobre el eje Y.
        """

        x = self.margenIzquierdo
        yInicio = self.margenSuperior
        yFin = self.alto - self.margenInferior

        numeroMarcas = 10

        for i in range(numeroMarcas + 1):

            proporcion = i / numeroMarcas

            altitud = (
                self.altitudMinima
                + proporcion
                * (
                    self.altitudMaxima
                    - self.altitudMinima
                )
            )

            y = (
                yFin
                - proporcion
                * (yFin - yInicio)
            )

            # Marca horizontal
            self.svg.addLine(
                x - 5,
                y,
                x,
                y,
                'black',
                1
            )

            # Valor de altitud
            self.svg.addText(
                f'{altitud:.0f}',
                x - 10,
                y + 5,
                'Arial',
                12,
                'text-anchor: end'
            )

    def generarPolilinea(self, puntos):
        """
        Genera la polilínea correspondiente al perfil
        de altimetría.
        """

        puntosSVG = []

        for punto in puntos:

            x = self.convertirX(
                punto['distancia']
            )

            y = self.convertirY(
                punto['altitud']
            )

            puntosSVG.append(
                f'{x:.2f},{y:.2f}'
            )

        cadenaPuntos = ' '.join(puntosSVG)

        self.svg.addPolyline(
            cadenaPuntos,
            'red',
            3,
            'none'
        )

    def generarNombresPuntos(self, puntos):
        """
        Escribe los nombres de los puntos que tienen
        atributo nombre.
        """

        for punto in puntos:

            nombre = punto['nombre']

            if nombre is not None:

                x = self.convertirX(
                    punto['distancia']
                )

                y = self.convertirY(
                    punto['altitud']
                )

                # Pequeño círculo para señalar el punto
                self.svg.addCircle(
                    x,
                    y,
                    4,
                    'blue'
                )

                # Nombre del punto
                self.svg.addText(
                    nombre,
                    x,
                    y - 10,
                    'Arial',
                    12,
                    'text-anchor: middle'
                )

    def generarTitulo(self):
        """
        Genera el título del gráfico.
        """

        self.svg.addText(
            'Perfil de altimetría de la etapa',
            self.ancho / 2,
            25,
            'Arial',
            20,
            'font-weight: bold; text-anchor: middle'
        )

    def generar(self):
        """
        Genera completamente el archivo SVG.
        """

        puntos = self.etapa.obtenerPuntos()

        if len(puntos) == 0:
            print('No se encontraron puntos en el XML.')
            return

        self.calcularEscalas(puntos)

        self.generarTitulo()

        self.generarEjes()

        self.generarMarcasEjeX(puntos)

        self.generarMarcasEjeY()

        self.generarPolilinea(puntos)

        self.generarNombresPuntos(puntos)

        self.svg.escribir(
            self.archivoSVG
        )

        print(
            'Creado el archivo:',
            self.archivoSVG
        )


class Generador(object):
    """
    Clase encargada de ejecutar el programa.
    """

    def ejecutar(self):
        """
        Ejecuta la generación del archivo SVG.
        """

        archivoXML = 'etapaEsquema.xml'
        archivoSVG = 'altimetria.svg'

        generador = GeneradorAltimetria(
            archivoXML,
            archivoSVG
        )

        generador.generar()


if __name__ == '__main__':
    Generador().ejecutar()