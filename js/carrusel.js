
class Carrusel {
    constructor() {
        this.busqueda = "Vuelta a España 2026";
        this.actual = 0;
        this.maximo = 4;

        this.fotografias = [];
        this.temporizador = null;
    }

    getFotografias() {
      const flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

      $.getJSON(flickrAPI, {
          tags: this.busqueda,
          tagmode: "any",
          format: "json"
      })
      .done(function(datos) {
          this.procesarJSONFotografias(datos);
      }.bind(this))
      .fail(function(error) {
          console.error("Error al obtener fotografías:", error);
      });
    }

    procesarJSONFotografias(datos) {
        this.fotografias = [];
        $.each(datos.items, function(i, item) {
            if (this.fotografias.length < 5) {
                this.fotografias.push({
                    titulo: item.title,
                    url: item.media.m
                });
            }
        }.bind(this));

        this.maximo = this.fotografias.length - 1;
        this.actual = 0;

        if (this.fotografias.length > 0) {
            this.mostrarFotografias();
        }
    }

    mostrarFotografias() {
        const seccion = $("<section></section>")
        const t = $("<h2></h2>")
        const articulo = $("<article></article>");

        const titulo = $("<h2></h2>")
            .text("Instantáneas de LaVuelta");

        const imagen = $("<img>")
            .attr("src", this.fotografias[this.actual].url)
            .attr("alt", this.fotografias[this.actual].titulo);

        articulo.append(titulo);
        articulo.append(imagen);
        seccion.append(articulo);
        console.log(seccion);
        $("main").append(seccion);

        // Cambiar la fotografía cada 3 segundos
        this.temporizador = setInterval(
            this.cambiarFotografia.bind(this),
            3000
        );
    }

    cambiarFotografia() {
        this.actual = (this.actual + 1) % (this.maximo + 1);

        const foto = this.fotografias[this.actual];

        $("main section article h2 + img")
            .attr("src", foto.url)
            .attr("alt", foto.titulo);
    }
}


// Crear e iniciar el carrusel
$(function() {
    const carrusel = new Carrusel();
    carrusel.getFotografias();
});
