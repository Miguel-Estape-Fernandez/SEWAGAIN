class Buscador{
    constructor() {
    this.searchElement = document.querySelector("search");

    this.searchElement.querySelector("label img")
        .addEventListener("click", this.buscar.bind(this));

    this.searchElement.querySelector("input")
        .addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                this.buscar();
            }
        });
    }


    buscar() {

        this.limpiar_busqueda();

        const textBusqueda = document.querySelector("search input").value;
        const resultados = [];

        if (textBusqueda != "") {
            const re = new RegExp(textBusqueda, "gi");

            const nodos = document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );

            let nodo = nodos.nextNode();

            while (nodo) {
                if (re.test(nodo.textContent)) {
                    resultados.push(nodo);
                }

                re.lastIndex = 0;
                nodo = nodos.nextNode();
            }
            resultados.forEach((n) => {
                this.marcar(n,textBusqueda);
            });

        }

    }

    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");

        marcas.forEach((marca) => {
            marca.replaceWith(
                document.createTextNode(marca.textContent)
            );
        });

        document.querySelector("body").normalize();
    }

    marcar(nodo,textBusqueda){
        const partes = nodo.textContent.split(new RegExp(`(${textBusqueda})`, "gi"));
        nodo.replaceWith(...partes.map((parte, indice) => {
            //los nodos pares nunca tiene el texto buscado
            if (indice % 2 === 0){ 
                return document.createTextNode(parte); 
            }
            const marca = document.createElement('mark');
            marca.textContent = parte;
            return marca;
        }));
    }

}



const buscar = new Buscador();