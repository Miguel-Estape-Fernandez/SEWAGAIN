
class Formulario {

    constructor() {
        // Inicializar la puntuación
        this.puntuacion = 0;

        // Obtener el botón de envío del formulario
        this.boton = document.querySelector(
            'form button[type="submit"]'
        );

        // Crear un EventListener para el evento click
        this.boton.addEventListener("click", (evento) => {
            this.analizar(evento);
        });
    }

    analizar(evento) {

        // Evitar el envío convencional del formulario
        evento.preventDefault();

        // Obtener el formulario asociado al botón pulsado
        const formulario = evento.target.closest("form");

        this.formulario = formulario;

        // Reiniciar la puntuación
        this.puntuacion = 0;

        // Obtener las respuestas del formulario

        // Pregunta 1: Número de etapa
        const numero = formulario.querySelector(
            'input[name="numero-etapa"]'
        ).value;

        if (Number(numero) === 10) {
            console.console.log("puntado1");
            
            this.puntuacion++;
        }

        // Pregunta 2: Fecha de la etapa
        const fecha = formulario.querySelector(
            'input[name="fecha-etapa"]'
        ).value;

        if (fecha === "2026-09-01") {
            console.console.log("puntado2");
            this.puntuacion++;
        }

        // Pregunta 3: Lugar de salida
        const salida = formulario.querySelector(
            'select[name="salida"]'
        ).value;

        if (salida === "Alcaraz") {
            console.console.log("puntado3");
            this.puntuacion++;
        }

        // Pregunta 4: Lugar de llegada
        const llegada = formulario.querySelector(
            'select[name="llegada"]'
        ).value;

        if (llegada === "Elche de la Sierra") {
            console.console.log("puntado4");
            this.puntuacion++;
        }

        // Pregunta 5: Tipo de etapa
        const tipoEtapa = formulario.querySelector(
            'input[name="tipo-etapa"]:checked'
        );

        if (tipoEtapa.value === "llana") {
            console.console.log("puntado5");
            this.puntuacion++;
        }

        // Pregunta 6: Puerto de montaña
        const puertoMontana = formulario.querySelector(
            'input[name="puerto-montana"]'
        ).checked;

        if (puertoMontana === true) {
            console.console.log("puntado6");
            this.puntuacion++;
        }

        // Pregunta 7: Puerto categoría especial
        const puertoEspecial = formulario.querySelector(
            'input[name="puerto-especial"]'
        ).checked;

        if (puertoEspecial === false) {
            console.console.log("puntado7");
            this.puntuacion++;
        }

        // Pregunta 8: Sprint intermedio
        const sprintIntermedio = formulario.querySelector(
            'input[name="sprint-intermedio"]'
        ).checked;

        if (sprintIntermedio === true) {
            console.console.log("puntado8");
            this.puntuacion++;
        }

        // Pregunta 9: Sprint bonificado
        const sprintBonificado = formulario.querySelector(
            'input[name="sprint-bonificado"]'
        ).checked;

        if (sprintBonificado === false) {
            console.console.log("puntado9");
            this.puntuacion++;
        }

        // Pregunta 10: Sin hitos
        const sinHitos = formulario.querySelector(
            'input[name="sin-hitos"]'
        ).checked;

        if (sinHitos === false) {
            console.console.log("puntado10");
            this.puntuacion++;
        }

        // Pregunta 11: Longitud de la etapa
        const longitud = formulario.querySelector(
            'input[name="longitud"]'
        ).value;

        if (Number(longitud) === 184.7) {
            console.console.log("puntado11");
            this.puntuacion++;
        }

        // Pregunta 12: Desnivel acumulado
        const desnivel = formulario.querySelector(
            'input[name="desnivel"]'
        ).value;

        if (Number(desnivel) === 1000) {
            console.console.log("puntado12");
            this.puntuacion++;
        }

        // Obtener las respuestas que no cuentan para la puntuación

        // Dureza de la etapa
        this.dureza = formulario.querySelector(
            'input[name="dureza"]'
        ).value;

        // Descripción de la etapa
        this.descripcion = formulario.querySelector(
            'textarea[name="descripcion"]'
        ).value;

        // Nombre del usuario
        this.usuario = formulario.querySelector(
            'input[name="nombre"]'
        ).value;

        // Mostrar la calificación
        this.calificar();
    }

    calificar() {

        // Crear un nuevo elemento párrafo
        const parrafo = document.createElement("p");

        // Asignar un identificador al párrafo
        parrafo.id = "resultado-calificacion";

        // Construir el mensaje de calificación
        parrafo.textContent =
            this.usuario + " has obtenido " +
            this.puntuacion + " puntos, la dureza que has " +
            "asignado a la etapa es " + this.dureza +
            " y tu descripción " + this.descripcion;

        // Eliminar el resultado anterior si existe
        const resultadoAnterior = this.formulario.nextElementSibling;

        if (resultadoAnterior !== null &&
            resultadoAnterior.id === "resultado-calificacion") {
            resultadoAnterior.remove();
        }

        // Añadir el párrafo debajo del formulario
        this.formulario.insertAdjacentElement(
            "afterend",
            parrafo
        );
    }
}

// Crear un objeto de la clase Formulario
const formulario = new Formulario();
