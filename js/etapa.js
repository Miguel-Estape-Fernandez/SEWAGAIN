class Etapa {
    constructor() {
        this.xml = null;
        this.ns = "";

        $("input[type='file']").on("change", (evento) => {
            const archivo = evento.target.files[0];

            if (archivo) {
                this.cargarArchivo(archivo);
            }
        });
    }

    cargarArchivo(archivo) {
        const lector = new FileReader();

        lector.onload = (evento) => {
            this.procesarXML(evento.target.result);
        };

        lector.onerror = () => {
            console.error("Error al leer el documento XML");
        };

        lector.readAsText(archivo);

    }

    procesarXML(cargado) {
        if (!cargado) {
            console.error("El documento XML no es válido");
            return;
        }

        const parser = new DOMParser();
        this.xml = parser.parseFromString(
            cargado,
            "application/xml"
        );
        if (this.xml.querySelector("parsererror")) {
            console.error("El documento XML no es válido");
            return;
        }
        this.ns = this.xml.documentElement.namespaceURI;
        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargador = new CargadorKML("xml/etapa.kml");
        cargador.leerArchivoKML();

        this.limpiarSelector();
    }

    actualizarTitulo(){
        const titulo = $("h2")
        const tagEtapa = this.xml.getElementsByTagNameNS(this.ns,"etapa")[0];
        let nuevoTexto = titulo.text();
        nuevoTexto += " " + tagEtapa.getAttribute("numero")
        nuevoTexto += " " + this.xml.getElementsByTagNameNS(this.ns,"ciudadInicio")[0].textContent.trim()
        nuevoTexto += " a " + this.xml.getElementsByTagNameNS(this.ns,"ciudadFinal")[0].textContent.trim()
        nuevoTexto += " (" + tagEtapa.getAttribute("fecha") + ")"

        titulo.text(nuevoTexto);

    }

    generarInformacionGeneral() {

        // Crear la sección HTML
        const seccion = $("<section>").attr("id", "informacionGeneral");

        // Crear encabezado Datos
        const encabezado = $("<h3>").text("Datos");
        seccion.append(encabezado);

        const lista = $("<ul>");

        const longitud = this.xml.getElementsByTagNameNS(this.ns, "longitudEtapa")[0];
        const desnivel = this.xml.getElementsByTagNameNS(this.ns, "desnivel")[0];

        const salida = this.xml.getElementsByTagNameNS(this.ns, "salida")[0];
        const meta = this.xml.getElementsByTagNameNS(this.ns, "meta")[0];

        const tiempoGanador = this.xml
            .getElementsByTagNameNS(this.ns,"etapa")[0]
            .getAttribute("tiempoGanador");

        // Longitud
        const textoLongitud = longitud.textContent.trim() +
            " " + longitud.getAttribute("unidades");

        // Desnivel
        const textoDesnivel = desnivel.textContent.trim() +
            " " + desnivel.getAttribute("unidades");

        // Coordenadas de salida
        const longitudSalida = salida.getElementsByTagNameNS(this.ns, "longitud")[0].textContent;
        const latitudSalida = salida.getElementsByTagNameNS(this.ns, "latitud")[0].textContent;
        const altitudSalida = salida.getElementsByTagNameNS(this.ns, "altitud")[0].textContent;

        const textoSalida = longitudSalida + ", " +
            latitudSalida + ", " + altitudSalida + " m";

        // Coordenadas de meta
        const longitudMeta = meta.getElementsByTagNameNS(this.ns, "longitud")[0].textContent;
        const latitudMeta = meta.getElementsByTagNameNS(this.ns, "latitud")[0].textContent;
        const altitudMeta = meta.getElementsByTagNameNS(this.ns, "altitud")[0].textContent;

        const textoMeta = longitudMeta + ", " +
            latitudMeta + ", " + altitudMeta + " m";

        const datos = [
            "Longitud: " + textoLongitud,
            "Desnivel: " + textoDesnivel,
            "Coordenadas de salida: " + textoSalida,
            "Coordenadas de meta: " + textoMeta,
            "Tiempo del ganador: " + this.formatearTiempo(tiempoGanador)
        ];

        datos.forEach(dato => {
            const elemento = document.createElement("li");
            $(elemento).text(dato);
            lista.append(elemento);
        });

        seccion.append(lista);

        // Crear encabezado Referencias
        const encabezadoReferencias = $("<h4>").text("Referencias");
        seccion.append(encabezadoReferencias);

        // Crear lista de referencias
        const listaReferencias = $("<ul>");

        const referencias = this.xml.getElementsByTagNameNS(
            this.ns,
            "referencia"
        );

        for (let i = 0; i < referencias.length; i++) {
            const url = referencias[i].textContent.trim();

            const elemento = document.createElement("li");
            const enlace = document.createElement("a");

            $(enlace)
                .attr("href", url)
                .attr("target", "_blank")
                .attr("rel", "noopener noreferrer")
                .text(url);

            $(elemento).append(enlace);
            listaReferencias.append(elemento);
        }

        seccion.append(listaReferencias);

        // Insertar la sección debajo del h2
        $("main > h2").after(seccion);  
    }



    generarClasificaciones() {
        // Crear la sección que contendrá las clasificaciones
        const seccion = $("<section>");

        // Crear el encabezado principal
        const titulo = $("<h3>");
        titulo.text("Clasificaciones");
        seccion.append(titulo);

        // Definir las diferentes clasificaciones
        const tiposClasificacion = [
            { nombre: "clasificacionEtapa", titulo: "Clasificación de la etapa" },
            { nombre: "clasificacionGeneral", titulo: "Clasificación general" },
            { nombre: "clasificacionEquipos", titulo: "Clasificación general por equipos" }
        ];

        // Recorrer los diferentes tipos de clasificación
        const xml = $(this.xml);

        tiposClasificacion.forEach(tipo => {

            const clasificacion = xml.find(tipo.nombre);

            // Comprobar que existe la clasificación
            if (clasificacion.length > 0) {

                // Crear encabezado de la clasificación
                const encabezado = $("<h4>");
                encabezado.text(tipo.titulo);
                seccion.append(encabezado);

                // Crear lista ordenada
                const lista = $("<ol>");

                clasificacion.find("clasificado").each((i, clasificado) => {

                    const elemento = $("<li>");

                    // Obtener información del elemento XML
                    const posicion = $(clasificado).attr("posicion");
                    const nombre = $(clasificado).text();
                    const diferencia = $(clasificado).attr("diferenciaDeTiempo");

                    // Construir el contenido del elemento HTML
                    elemento.text(posicion + ". " + nombre);

                    if (diferencia) {
                        elemento.text(elemento.text() + " (Diferencia: " +
                            this.formatearTiempo(diferencia) + ")");
                    }

                    lista.append(elemento);
                });

                seccion.append(lista);
            }
        });

        // Insertar la sección después de la información general
        $("section").last().after(seccion);
    }

    formatearTiempo(tiempo) {
        const partes = tiempo.split(new RegExp(("([A-Z]|[a-z])+")));
        partes.shift()
        partes.pop()

        const formatMap = new Map();
        formatMap.set("P", "")
        formatMap.set("T", "")
        formatMap.set("H", "horas, ")
        formatMap.set("M", "minutos, ")
        formatMap.set("S", "segundos")

        let aux = "";
        partes.forEach((p, i) => {
            if (i % 2 === 0) {
                aux += formatMap.get(p) + "";
            } else {
                aux += p + " ";
            }
        });
        return aux;
        /*
        const horas = parseInt(partes[2]);
        const minutos = parseInt(partes[4]);
        const segundos = parseInt(partes[6]);

        return `${horas} horas, ${minutos} minutos y ${segundos} segundos`;
        */
    }

   
    generarMultimedia() {
        // Crear la sección multimedia
        const seccion = $("<section>");

        // Crear el encabezado
        const titulo = $("<h3>");
        titulo.text("Multimedia");
        seccion.append(titulo);

        const xml = $(this.xml);
        const tituloImg = $("<h4>");
        tituloImg.text("Imagenes");
        seccion.append(tituloImg);
        // Recorrer las fotografías
        xml.find("foto").each(function() {
            const imagen = $("<img>");

            imagen.attr("src", $(this).text().trim());
            imagen.attr("alt", "Fotografía de la etapa");

            seccion.append(imagen);
        });

        const tituloAudio = $("<h4>");
        tituloAudio.text("Audios");
        seccion.append(tituloAudio);
        // Recorrer los audios
        xml.find("audio").each(function() {
            const audio = $("<audio>");
            audio.attr("controls", "");

            const source = $("<source>");
            source.attr("src", $(this).text().trim());
            source.attr("type", "audio/mpeg");

            audio.append(source);
            seccion.append(audio);
        });


        const tituloVideo = $("<h4>");
        tituloVideo.text("Videos");
        seccion.append(tituloVideo);
        // Recorrer los vídeos
        xml.find("video").each(function() {
            const video = $("<video>");
            video.attr("controls", "");

            const source = $("<source>");
            source.attr("src", $(this).text().trim());
            source.attr("type", "video/mp4");

            video.append(source);
            seccion.append(video);
        });

        // Insertar después de las clasificaciones
        $("section").last().after(seccion);
    }


    generarAltimetria() {
        // Crear la sección
        const seccion = $("<section>");

        // Crear el encabezado
        const titulo = $("<h3>");
        titulo.text("Altimetría");

        // Crear la imagen
        const imagen = $("<img>");
        imagen.attr("src", "xml/altimetria.svg");
        imagen.attr("alt", "Gráfico de altimetría de la etapa");

        // Añadir los elementos a la sección
        seccion.append(titulo);
        seccion.append(imagen);

        // Añadir la sección al final del documento
        $("section").last().after(seccion);
    }

    limpiarSelector() {

        // Eliminar el label asociado al selector
        $("label[for='archivoxXML'], label[for='archivoXML']")
            .remove();

        // Eliminar el input de selección de archivo
        $("input[type='file']")
            .remove();
    }


}

class CargadorKML {
    constructor(ruta) {
        this.ruta_kml = ruta;
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
        this.marcadores_kml = [];
        this.mapa = null;
    }

    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("No se pudo cargar el archivo KML");
                }

                return respuesta.text();
            })
            .then(contenido => {
                const parser = new DOMParser();

                this.xml = parser.parseFromString(
                    contenido,
                    "application/xml"
                );

                if (this.xml.querySelector("parsererror")) {
                    throw new Error("El archivo KML no es válido");
                }

                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch(error => {
                console.error("Error al cargar el KML:", error);
            });
    }

    procesarArchivoKML() {
        const ns = this.xml.documentElement.namespaceURI;

        // Obtener el recorrido completo (LineString)
        const linea = this.xml.getElementsByTagNameNS(
            ns,
            "LineString"
        )[0];

        if (!linea) {
            throw new Error("No se encontró el recorrido en el KML");
        }

        const coordenadas = linea
            .getElementsByTagNameNS(ns, "coordinates")[0]
            .textContent.trim()
            .split(/\s+/);

        // Transformar las coordenadas a formato Leaflet
        this.puntos_kml = coordenadas.map(coordenada => {
            const valores = coordenada.split(",").map(Number);

            return [valores[1], valores[0]];
        });

        // Obtener los marcadores individuales
        const placemarks = this.xml.getElementsByTagNameNS(
            ns,
            "Placemark"
        );

        for (let i = 0; i < placemarks.length; i++) {
            const punto = placemarks[i].getElementsByTagNameNS(
                ns,
                "Point"
            )[0];

            if (!punto) {
                continue;
            }

            const nombre = placemarks[i]
                .getElementsByTagNameNS(ns, "name")[0]
                .textContent.trim();

            const coordenada = punto
                .getElementsByTagNameNS(ns, "coordinates")[0]
                .textContent.trim();

            const valores = coordenada.split(",").map(Number);

            // Corregir coordenadas que aparecen invertidas
            if (Math.abs(valores[0]) <= 90 &&
                Math.abs(valores[1]) > 90) {
                [valores[0], valores[1]] = [valores[1], valores[0]];
            }

            const posicion = [valores[1], valores[0]];

            this.marcadores_kml.push({
                nombre: nombre,
                posicion: posicion
            });

            // Identificar el punto de salida
            if (nombre.toLowerCase() === "salida") {
                this.salida = posicion;
            }
        }

        if (!this.salida) {
            throw new Error("No se encontró el punto de salida");
        }
    }

    insertarCapaKML() {
        // Crear la sección del mapa
        const seccion = document.createElement("section");

        const titulo = document.createElement("h3");
        titulo.textContent = "Mapa etapa";

        const contenedor = document.createElement("div");

        seccion.appendChild(titulo);
        seccion.appendChild(contenedor);

        // Insertar la sección debajo de la altimetría
        const secciones = document.querySelectorAll("main > section");
        const ultimaSeccion = secciones[secciones.length - 1];

        ultimaSeccion.insertAdjacentElement("afterend", seccion);

        // Crear el mapa centrado en la salida
        this.mapa = L.map(contenedor).setView(this.salida, 8);

        // Añadir el mapa base
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(this.mapa);

        // Dibujar el recorrido completo
        L.polyline(this.puntos_kml, {
            color: "red",
            weight: 4
        }).addTo(this.mapa);

        // Añadir los marcadores
        this.marcadores_kml.forEach(marcador => {
            L.marker(marcador.posicion)
                .addTo(this.mapa)
                .bindPopup(marcador.nombre);
        });
    }
}


const etapa = new Etapa();
