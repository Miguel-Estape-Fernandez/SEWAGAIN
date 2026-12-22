class Meteorologia {
  constructor(ciudad = "A Coruña,ES") {
    this.ciudad = ciudad;
    this.apiKey = "b8e6ed7f9bc5233d352d7a779c4869df";
    this.unidades = "metric";
    this.lang = "es";

    this.$actual = $("#tiempo-actual");
    this.$prevision = $("#prevision");
  }

  init() {
    this.cargarActual();
    this.cargarPrevision();
  }

  cargarActual() {
    this.$actual.html("<p>Cargando tiempo actual...</p>");

    $.getJSON(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        q: this.ciudad,
        units: this.unidades,
        lang: this.lang,
        appid: this.apiKey
      }
    )
    .done(data => {
      this.$actual.html(`
        <h2>Tiempo actual en ${data.name}</h2>
        <p>Temperatura: ${data.main.temp} °C</p>
        <p>Condición: ${data.weather[0].description}</p>
        <p>Humedad: ${data.main.humidity}%</p>
        <p>Viento: ${data.wind.speed} m/s</p>
      `);
    })
    .fail(() => {
      this.$actual.html("<p>Error al cargar el tiempo actual.</p>");
    });
  }

  cargarPrevision() {

    this.$prevision.html("<p>Cargando previsión...</p>");

    $.getJSON(
      "https://api.openweathermap.org/data/2.5/forecast",
      {
        q: this.ciudad,
        units: this.unidades,
        lang: this.lang,
        appid: this.apiKey
      }
    )
    .done(data => {

      // Filtrar una predicción por día (12:00)
      const previsiones = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
      );

      let contenido = `
        <h2>Previsión meteorológica en A Coruña</h2>
        <ul>
      `;

      previsiones.forEach(dia => {

        const fecha = new Date(dia.dt * 1000).toLocaleDateString(
          "es-ES",
          {
            weekday: "long",
            day: "numeric",
            month: "long"
          }
        );

        contenido += `
          <li>
            ${fecha}<br>
            Temperatura: ${dia.main.temp} °C<br>
            Estado: ${dia.weather[0].description}<br>
            Humedad: ${dia.main.humidity}%<br>
            Viento: ${dia.wind.speed} m/s
          </li>
        `;
      });

      contenido += "</ul>";

      this.$prevision.html(contenido);

    })
    .fail((jqXHR) => {
      this.$prevision.html(`
        <p>Error al cargar la previsión:
        ${jqXHR.status} ${jqXHR.statusText}</p>
      `);
    });
  }
}

$(document).ready(() => {

  const meteorologia = new Meteorologia("A Coruña,ES");

  meteorologia.init();

});