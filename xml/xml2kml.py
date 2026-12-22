# 02020-KML.py
# -*- coding: utf-8 -*-

"""
Lee la información de una etapa desde un archivo XML utilizando
expresiones XPath y genera un archivo KML.

Colores de los puntos:
    - Rojo: salida y meta
    - Verde: puertos de montaña
    - Azul: sprints intermedios
    - Amarillo: puntos anónimos
"""

import xml.etree.ElementTree as ET


class EtapaXML(object):
    """
    Lee la información de la etapa mediante expresiones XPath.
    """

    def __init__(self, nombreArchivo):
        """
        Carga el archivo XML y define el namespace.
        """

        self.arbol = ET.parse(nombreArchivo)
        self.raiz = self.arbol.getroot()

        # etapa utilizado por los elementos del XML
        self.etapa = {
            'etapa': 'http://www.uniovi.es'
        }

    def obtenerNombreEtapa(self):
        """
        Obtiene el nombre de la etapa mediante XPath.
        """

        return self.raiz.attrib.get('nombre')

    def obtenerSalida(self):
        """
        Obtiene las coordenadas de salida mediante XPath.
        """

        nodo = self.raiz.find(
            './/etapa:salida/etapa:coordenadas',
            self.etapa
        )

        return self.obtenerCoordenadas(nodo)

    def obtenerMeta(self):
        """
        Obtiene las coordenadas de meta mediante XPath.
        """

        nodo = self.raiz.find(
            './/etapa:meta/etapa:coordenadas',
            self.etapa
        )

        return self.obtenerCoordenadas(nodo)

    def obtenerPuertos(self):
        """
        Obtiene todos los puertos de montaña mediante XPath.
        """

        puertos = []

        nodos = self.raiz.findall(
            './/etapa:puertoDeMontaña',
            self.etapa
        )

        for nodo in nodos:

            coordenadas = nodo.find(
                'etapa:coordenadas',
                self.etapa
            )

            nombre = nodo.attrib.get(
                'nombre',
                'Puerto de montaña'
            )

            puertos.append({
                'nombre': nombre,
                'coordenadas': self.obtenerCoordenadas(
                    coordenadas
                )
            })

        return puertos

    def obtenerSprints(self):
        """
        Obtiene todos los sprints mediante XPath.
        """

        sprints = []

        nodos = self.raiz.findall(
            './/etapa:sprint',
            self.etapa
        )

        contador = 1

        for nodo in nodos:

            coordenadas = nodo.find(
                'etapa:coordenadas',
                self.etapa
            )

            sprints.append({
                'nombre': 'Sprint {}'.format(contador),
                'coordenadas': self.obtenerCoordenadas(
                    coordenadas
                )
            })

            contador += 1

        return sprints

    def obtenerPuntos(self):
        """
        Obtiene todos los puntos de la etapa mediante XPath.
        """

        puntos = []

        nodos = self.raiz.findall(
            './/etapa:punto',
            self.etapa
        )

        contador = 1

        for nodo in nodos:

            coordenadas = nodo.find(
                'etapa:coordenadas',
                self.etapa
            )

            nombre = nodo.attrib.get('nombre')

            # Si no tiene nombre, es un punto anónimo
            if nombre is None:
                nombre = 'Punto {}'.format(contador)
                anonimo = True
            else:
                anonimo = False

            puntos.append({
                'nombre': nombre,
                'anonimo': anonimo,
                'coordenadas': self.obtenerCoordenadas(
                    coordenadas
                )
            })

            contador += 1

        return puntos

    def obtenerCoordenadas(self, nodo):
        """
        Obtiene longitud, latitud y altitud de un elemento
        <coordenadas>.
        """

        longitud = nodo.find(
            'etapa:longitud',
            self.etapa
        ).text.strip()

        latitud = nodo.find(
            'etapa:latitud',
            self.etapa
        ).text.strip()

        altitud = nodo.find(
            'etapa:altitud',
            self.etapa
        ).text.strip()

        return {
            'longitud': longitud,
            'latitud': latitud,
            'altitud': altitud
        }


class Kml(object):
    """
    Genera un archivo KML con puntos y líneas.
    """

    def __init__(self):
        """
        Crea el elemento raíz y el espacio de nombres.
        """

        self.raiz = ET.Element(
            'kml',
            xmlns='http://www.opengis.net/kml/2.2'
        )

        self.doc = ET.SubElement(
            self.raiz,
            'Document'
        )

    def addPlacemark(
            self,
            nombre,
            descripcion,
            longitud,
            latitud,
            altitud,
            color,
            modoAltitud):

        """
        Añade un Placemark con un punto.
        """

        pm = ET.SubElement(
            self.doc,
            'Placemark'
        )

        ET.SubElement(
            pm,
            'name'
        ).text = nombre

        ET.SubElement(
            pm,
            'description'
        ).text = descripcion

        estilo = ET.SubElement(
            pm,
            'Style'
        )

        icono = ET.SubElement(
            estilo,
            'IconStyle'
        )

        ET.SubElement(
            icono,
            'color'
        ).text = color

        punto = ET.SubElement(
            pm,
            'Point'
        )

        ET.SubElement(
            punto,
            'coordinates'
        ).text = '{},{},{}'.format(
            longitud,
            latitud,
            altitud
        )

        ET.SubElement(
            punto,
            'altitudeMode'
        ).text = modoAltitud

    def addLineString(
            self,
            nombre,
            extrude,
            tesela,
            listaCoordenadas,
            modoAltitud,
            color,
            ancho):

        """
        Añade un Placemark con una línea.
        """

        pm = ET.SubElement(
            self.doc,
            'Placemark'
        )

        ET.SubElement(
            pm,
            'name'
        ).text = nombre

        ls = ET.SubElement(
            pm,
            'LineString'
        )

        ET.SubElement(
            ls,
            'extrude'
        ).text = extrude

        ET.SubElement(
            ls,
            'tessellation'
        ).text = tesela

        ET.SubElement(
            ls,
            'coordinates'
        ).text = listaCoordenadas

        ET.SubElement(
            ls,
            'altitudeMode'
        ).text = modoAltitud

        estilo = ET.SubElement(
            pm,
            'Style'
        )

        linea = ET.SubElement(
            estilo,
            'LineStyle'
        )

        ET.SubElement(
            linea,
            'color'
        ).text = color

        ET.SubElement(
            linea,
            'width'
        ).text = ancho

    def escribir(self, nombreArchivoKML):
        """
        Escribe el archivo KML.
        """

        arbol = ET.ElementTree(self.raiz)

        ET.indent(arbol)

        arbol.write(
            nombreArchivoKML,
            encoding='utf-8',
            xml_declaration=True
        )


class GeneradorEtapa(object):
    """
    Genera el archivo KML a partir de la información
    almacenada en el XML.
    """

    def __init__(self, nombreXML, nombreKML):

        self.etapa = EtapaXML(nombreXML)
        self.kml = Kml()
        self.nombreKML = nombreKML

    def generarSalida(self):
        """
        Genera el punto de salida en rojo.
        """

        salida = self.etapa.obtenerSalida()

        self.kml.addPlacemark(
            'Salida',
            'Salida de la etapa',
            salida['longitud'],
            salida['latitud'],
            salida['altitud'],
            'ff0000ff',
            'relativeToGround'
        )

    def generarMeta(self):
        """
        Genera el punto de meta en rojo.
        """

        meta = self.etapa.obtenerMeta()

        self.kml.addPlacemark(
            'Meta',
            'Meta de la etapa',
            meta['longitud'],
            meta['latitud'],
            meta['altitud'],
            'ff0000ff',
            'relativeToGround'
        )

    def generarPuertos(self):
        """
        Genera los puertos de montaña en verde.
        """

        puertos = self.etapa.obtenerPuertos()

        for puerto in puertos:

            coordenadas = puerto['coordenadas']

            self.kml.addPlacemark(
                puerto['nombre'],
                'Puerto de montaña',
                coordenadas['longitud'],
                coordenadas['latitud'],
                coordenadas['altitud'],
                'ff00ff00',
                'relativeToGround'
            )

    def generarSprints(self):
        """
        Genera los sprints intermedios en azul.
        """

        sprints = self.etapa.obtenerSprints()

        for sprint in sprints:

            coordenadas = sprint['coordenadas']

            self.kml.addPlacemark(
                sprint['nombre'],
                'Sprint intermedio',
                coordenadas['longitud'],
                coordenadas['latitud'],
                coordenadas['altitud'],
                'ffff0000',
                'relativeToGround'
            )

    def generarPuntosAnonimos(self):
        """
        Genera los puntos anónimos en amarillo.
        """

        puntos = self.etapa.obtenerPuntos()

        for punto in puntos:

            if punto['anonimo']:

                coordenadas = punto['coordenadas']

                self.kml.addPlacemark(
                    punto['nombre'],
                    'Punto anónimo',
                    coordenadas['longitud'],
                    coordenadas['latitud'],
                    coordenadas['altitud'],
                    'ff00ffff',
                    'relativeToGround'
                )

    def generarLineaEtapa(self):
        """
        Genera la línea de la planimetría utilizando los
        puntos de la etapa.
        """

        puntos = self.etapa.obtenerPuntos()

        coordenadas = []

        for punto in puntos:

            datos = punto['coordenadas']

            coordenadas.append(
                '{},{},{}'.format(
                    datos['longitud'],
                    datos['latitud'],
                    datos['altitud']
                )
            )

        listaCoordenadas = '\n'.join(
            coordenadas
        )

        self.kml.addLineString(
            self.etapa.obtenerNombreEtapa(),
            '1',
            '1',
            listaCoordenadas,
            'relativeToGround',
            'ff0000ff',
            '5'
        )

    def generar(self):
        """
        Genera todos los elementos del KML.
        """

        self.generarLineaEtapa()
        self.generarSalida()
        self.generarPuntosAnonimos()
        self.generarMeta()
        self.generarPuertos()
        self.generarSprints()


        self.kml.escribir(
            self.nombreKML
        )


def main():

    """
    Programa principal.
    """

    nombreXML = 'etapaEsquema.xml'
    nombreKML = 'etapa.kml'

    generador = GeneradorEtapa(
        nombreXML,
        nombreKML
    )

    generador.generar()

    print(
        'Creado el archivo:',
        nombreKML
    )


if __name__ == '__main__':
    main()
