class Noticias {

    constructor() {
  
        this.busqueda = '("La Vuelta 2026" | "Vuelta a España 2026") + ("NSN Cycling Team" | NSN)';
        this.url = "https://api.thenewsapi.com/v1/news/all";
        this.apiToken = "wzKp6xLraWh9O95cIZoYx2a8s6IUEDsf5NETPl1P";

        this.buscar()
            .then(function (datosJSON) {
                this.procesarInformacion(datosJSON);
            }.bind(this))
            .catch(function (error) {
                console.error("No se pudieron obtener las noticias:", error);
                const aviso = document.createElement("p");
                aviso.textContent = "No ha sido posible cargar las noticias.";
                document.querySelector("#noticias").appendChild(aviso);
            });
    }


    buscar() {
        const parametros = new URLSearchParams({
            api_token: this.apiToken,
            search: this.busqueda,
            search_fields: "title,description,keywords,main_text",
            language: "es,en",
            limit: "5"
        });

        return fetch(this.url + "?" + parametros.toString())
            .then(function (respuesta) {
                if (!respuesta.ok) {
                    throw new Error("Error HTTP " + respuesta.status);
                }
                return respuesta.json();
            });
    }

    procesarInformacion(datosJSON) {
        const noticias = datosJSON.data || [];
        const seccion = document.createElement("section");

        if (noticias.length === 0) {
            const aviso = document.createElement("p");
            aviso.textContent = "No se han encontrado noticias para la búsqueda indicada.";
            seccion.appendChild(aviso);
            return;
        }

        noticias.forEach(function (noticia) {
            const titular = document.createElement("h3");
            const entradilla = document.createElement("p");
            const enlace = document.createElement("a");

            titular.textContent = noticia.title || "Noticia sin titular";
            entradilla.textContent = noticia.description || noticia.snippet ||
                "No hay entradilla disponible.";
            enlace.href = noticia.url;
            enlace.textContent = "Leer noticia en " + (noticia.source || "la fuente");
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";

            seccion.appendChild(titular);
            seccion.appendChild(entradilla);
            seccion.appendChild(enlace);
        });

        document.querySelector("main").insertAdjacentElement("beforeend",seccion);

    }
}

const noticias = new Noticias();
