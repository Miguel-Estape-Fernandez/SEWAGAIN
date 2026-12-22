
class Ciclista{
    constructor(dorsal,nacionalidad,nacionalidad_codigo,nombre,apellidos,fecha_nacimiento){
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidad_codigo = nacionalidad_codigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fecha_nacimiento = fecha_nacimiento;
    }

    getNombreCompleto(){
        return this.nombre + " - " + this.apellidos;
    }

    getDorsal(){
        return this.dorsal;
    }

    getInformacionAdicional(){
        return this.fecha_nacimiento + ", " + this.nacionalidad;
    }
}

class Equipo {

    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.alineacion = [];
    }

    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    datosBasicos() {
        return this.nombre + " (" + this.codigoUCI + ")";
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
               "<li>Director: " + this.director + "</li>" +
               "<li>Categoría: " + this.categoria + "</li>" +
               "</ul>";
    }

    getPaginaWeb() {
        const seccion = document.querySelector("section");

        const parrafo = document.createElement("p");
        const enlace = document.createElement("a");

        enlace.href = this.paginaWeb;
        enlace.textContent = "Página web oficial del equipo";

        parrafo.appendChild(enlace);
        seccion.appendChild(parrafo);
    }

    async leerEquipo(){
        try {
            const respuesta = await fetch("js/lavuelta.json");
            if (!respuesta.ok) {
                throw new Error("Documento no ha sido encontrado");
            }
            const datos = await respuesta.json();
            const equipo = datos.equipos.find(
                e => e.codigo_uci === this.codigoUCI
                );
            if (!equipo) {
                throw new Error("Equipo no encontrado");
            }
            this.alinearCiclistas(equipo);
            this.mostrarAlineacion();
        } catch(error) {
            console.log(error.message);
        }
    }

    alinearCiclistas(equipo){
        equipo.corredores.forEach(ciclista => {
            this.alineacion.push(new Ciclista(
                                            ciclista.dorsal,
                                            ciclista.nacionalidad,
                                            ciclista.nacionalidad_codigo,
                                            ciclista.nombre,
                                            ciclista.apellidos,
                                            ciclista.fecha_nacimiento
            ))
        });
    }
    
    mostrarAlineacion(){
        const seccion = document.querySelectorAll("section")[1];

        this.alineacion.sort((a, b) => a.dorsal - b.dorsal);
        this.alineacion.forEach(ciclista => {
            const article = document.createElement("article");

            const title = document.createElement("h4");
            title.textContent = ciclista.getNombreCompleto();

            const parrafoDorsal = document.createElement("p");
            parrafoDorsal.textContent = ciclista.getDorsal();

            const parrafoInfo = document.createElement("p");
            parrafoInfo.textContent = ciclista.getInformacionAdicional();

            article.appendChild(title);

            article.insertAdjacentHTML("beforeend",
                '<img src="multimedia/icono-ciclista.png" width="128" height="128" alt="Icono de ciclista">');

            article.appendChild(parrafoDorsal);
            article.appendChild(parrafoInfo);

            seccion.appendChild(article);
        });
    }

}

const equipo = new Equipo(
    "NSN CYCLING TEAM",
    "NSN",
    "Suiza"
);

equipo.rellenarAtributos(
    "MC CARTY Jonathan",
    "UCI WorldTeam",
    "https://www.lavuelta.es/es/equipo/NSN/nsn-cycling-team"
);

const encabezado = document.querySelector("h2");
const seccion = document.createElement("section");
const titulo = document.createElement("h3");

titulo.textContent = equipo.datosBasicos() + " - " + equipo.getPais();

seccion.appendChild(titulo);

seccion.insertAdjacentHTML("beforeend", equipo.getInformacionSecundaria());
encabezado.insertAdjacentElement("afterend", seccion);
equipo.getPaginaWeb();

equipo.leerEquipo();