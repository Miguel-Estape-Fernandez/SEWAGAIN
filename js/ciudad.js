class Ciudad {

    constructor(nombreCiudad, pais, gentilicio){
        this.nombreCiudad = nombreCiudad;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.coordenadas = [];
        this.apiKey = "b8e6ed7f9bc5233d352d7a779c4869df";
        this.url = "https://api.openweathermap.org/data/2.5/weather";
    }

    rellenarAtributos(poblacion, coordenadas){
        this.poblacion = poblacion;
        this.coordenadas = coordenadas;
    }

    getCiudad(){
        return this.nombreCiudad;
    }

    getPais(){
        return this.pais;
    }

    getInformacionSecundaria(){

        return "<ul> <li> Gentilicio: " + this.gentilicio + "</li> <li>Población: " + this.poblacion + "</li> </ul>";

    }

    escribeCoordenadas(section){
        const coordenadas = document.createElement("p");
        coordenadas.textContent = "Latitudud: " + this.coordenadas[0] + ", " +
                                     "Longitud: " + this.coordenadas[1];
        
        section.appendChild(coordenadas);
    }

    getMeteorologia(seccion) {
        $.ajax({
            url: this.url,
            method: "GET",
            dataType: "xml",
            data: {
                lat: this.coordenadas[0],
                lon: this.coordenadas[1],
                appid: this.apiKey,
                mode: "xml",
                units: "metric",
                lang: "es"
            }
        })
        .done(function (datosXML) {
            this.procesarXML(datosXML, seccion);
        }.bind(this))
        .fail(function (jqXHR, estado, error) {
            console.error("No se pudo obtener la meteorología:", estado, error);
            const aviso = document.createElement("p");
            aviso.textContent = "No ha sido posible cargar la información meteorológica.";
            this.seccion.insertAdjacentElement("afterend", aviso);
        }.bind(this));
    }

    procesarXML(datosXML, seccion) {
        const xml = $(datosXML);
        const temperatura = xml.find("temperature").attr("value");
        const sensacion = xml.find("feels_like").attr("value");
        const humedad = xml.find("humidity").attr("value");
        const presion = xml.find("pressure").attr("value");
        const velocidadViento = xml.find("wind speed").attr("value");
        const direccionViento = xml.find("wind direction").attr("name") ||
            xml.find("wind direction").attr("code") ||
            xml.find("wind direction").attr("value");
        const salidaSol = xml.find("city sun").attr("rise");
        const puestaSol = xml.find("city sun").attr("set");
        const icono = xml.find("weather").attr("icon");
        const descripcion = xml.find("weather").attr("value");

        const fecha = new Date();
        const fechaTexto = String(fecha.getDate()).padStart(2, "0") + "/" +
            String(fecha.getMonth() + 1).padStart(2, "0") + "/" +
            fecha.getFullYear();

        const hora = function (marcaTiempo) {

            const instante = /^\d+$/.test(marcaTiempo)
                ? new Date(Number(marcaTiempo) * 1000)
                : new Date(marcaTiempo);
            return instante.toLocaleTimeString("es-ES", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Europe/Madrid"
            });
        };

        this.mostrarMeteorologia({
            fecha: fechaTexto,
            temperatura: temperatura,
            sensacion: sensacion,
            humedad: humedad,
            presion: presion,
            velocidadViento: velocidadViento,
            direccionViento: direccionViento,
            salidaSol: hora(salidaSol),
            puestaSol: hora(puestaSol),
            icono: icono,
            descripcion: descripcion
        }, seccion);
    }

    mostrarMeteorologia(datos, seccionDatos) {

        const seccion = document.createElement("section");
        const titulo = document.createElement("h3");
        titulo.textContent = "El tiempo meteorológico hoy (" + datos.fecha + ")";
        seccion.appendChild(titulo);

        const imagen = document.createElement("img");
        imagen.src = "https://openweathermap.org/img/wn/" + datos.icono + "@2x.png";
        imagen.alt = datos.descripcion || "Icono del tiempo meteorológico";
        seccion.appendChild(imagen);

        const lista = document.createElement("ul");
        const elementos = [
            "Temperatura actual: " + datos.temperatura + " °C",
            "Sensación térmica: " + datos.sensacion + " °C",
            "Humedad: " + datos.humedad + " %",
            "Presión atmosférica: " + datos.presion + " hPa",
            "Velocidad del viento: " + datos.velocidadViento + " m/s",
            "Dirección del viento: " + datos.direccionViento,
            "Salida del sol: " + datos.salidaSol,
            "Puesta del sol: " + datos.puestaSol
        ];

        elementos.forEach(function (texto) {
            const elemento = document.createElement("li");
            elemento.textContent = texto;
            lista.appendChild(elemento);
        });

        seccion.appendChild(lista);
        seccionDatos.insertAdjacentElement("afterend", seccion);
    }

}

const ciudad = new Ciudad("Alcaraz", "España", "alcaraceño ");

ciudad.rellenarAtributos(1283, [38.6701944,-2.492611111111111]);

const encabezado = document.querySelector("h2");
const seccion = document.createElement("section");
const titulo = document.createElement("h3");

titulo.textContent = ciudad.getCiudad() + " (" + ciudad.getPais() + ")";

seccion.appendChild(titulo);
seccion.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());

ciudad.escribeCoordenadas(seccion);

encabezado.insertAdjacentElement("afterend", seccion);
console.log(seccion)
ciudad.getMeteorologia(seccion);
