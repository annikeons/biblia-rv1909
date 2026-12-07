
// ================================================
// BUSCADOR BÍBLICO
// ================================================

let indiceBusqueda = null;
let cargaIndice = null;


// ================================================
// 1. NORMALIZAR TEXTO
// ================================================

function normalizarTexto(texto) {

    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}


// ================================================
// 2. CARGAR EL ÍNDICE BÍBLICO
// ================================================

async function cargarIndiceBusqueda() {

    if (indiceBusqueda) {
        return indiceBusqueda;
    }

    if (cargaIndice) {
        return cargaIndice;
    }

    cargaIndice = (async () => {

        const respuesta = await fetch(
            "./datos/indice-biblia.json"
        );

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el índice bíblico.");
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
            throw new Error("El índice bíblico tiene un formato incorrecto.");
        }

        indiceBusqueda = datos;

        console.log(
            "Índice de búsqueda cargado:",
            indiceBusqueda.length,
            "versículos"
        );

        return indiceBusqueda;

    })();

    try {

        return await cargaIndice;

    } catch (error) {

        cargaIndice = null;

        throw error;
    }
}


// ================================================
// 3. CREAR LA INTERFAZ DEL BUSCADOR
// ================================================

function crearBuscador() {

    const catalogo = document.getElementById("catalogo-biblia");

    if (!catalogo) return;

    // Evitar crear dos buscadores.

    if (document.getElementById("buscador-biblia")) {
        return;
    }

    const buscador = document.createElement("section");

    buscador.id = "buscador-biblia";
    buscador.classList.add("buscador-biblia");


    // Título.

    const titulo = document.createElement("h2");

    titulo.textContent = "Buscar en la Biblia";

    buscador.appendChild(titulo);


    // Formulario.

    const formulario = document.createElement("form");

    formulario.classList.add("formulario-busqueda");


    // Campo de búsqueda.

    const campo = document.createElement("input");

    campo.type = "search";
    campo.id = "campo-busqueda-biblia";

    campo.placeholder = "Escribe una palabra o expresión...";

    campo.autocomplete = "off";

    campo.setAttribute(
        "aria-label",
        "Buscar palabras en la Biblia"
    );


    // Botón.

    const boton = document.createElement("button");

    boton.type = "submit";
    boton.classList.add("menu-item");

    boton.textContent = "Buscar";


    formulario.appendChild(campo);
    formulario.appendChild(boton);

    buscador.appendChild(formulario);


    // Estado de la búsqueda.

    const estado = document.createElement("p");

    estado.classList.add("estado-busqueda");

    estado.setAttribute("aria-live", "polite");

    buscador.appendChild(estado);


    // Resultados.

    const resultados = document.createElement("div");

    resultados.classList.add("resultados-busqueda");

    buscador.appendChild(resultados);


    // ============================================
    // 4. EJECUTAR LA BÚSQUEDA
    // ============================================

    formulario.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        const consulta = normalizarTexto(campo.value);

        resultados.innerHTML = "";
        estado.textContent = "";

        if (!consulta) {

            estado.textContent =
                "Escribe una palabra o expresión para buscar.";

            return;
        }

        if (consulta.length < 2) {

            estado.textContent =
                "Escribe al menos dos caracteres.";

            return;
        }

        estado.textContent = "Buscando en las Escrituras...";

        boton.disabled = true;

        try {

            const indice = await cargarIndiceBusqueda();

            const coincidencias = indice.filter(versiculo => {

                return normalizarTexto(versiculo.texto)
                    .includes(consulta);

            });

            mostrarResultadosBusqueda(
                coincidencias,
                estado,
                resultados
            );

        } catch (error) {

            console.error("Error en el buscador:", error);

            estado.textContent =
                "No se pudo realizar la búsqueda. Comprueba que el índice bíblico esté disponible.";

        } finally {

            boton.disabled = false;
        }

    });


    // Colocar el buscador al principio del catálogo.

    catalogo.prepend(buscador);
}


// ================================================
// 5. MOSTRAR LOS RESULTADOS
// ================================================

function mostrarResultadosBusqueda(
    coincidencias,
    estado,
    contenedor
) {

    contenedor.innerHTML = "";

    if (coincidencias.length === 0) {

        estado.textContent =
            "No se encontraron coincidencias.";

        return;
    }

    estado.textContent =
        `Se encontraron ${coincidencias.length.toLocaleString("es-EC")} coincidencias.`;

    const LIMITE_RESULTADOS = 100;

    const resultadosVisibles = coincidencias.slice(
        0,
        LIMITE_RESULTADOS
    );

    resultadosVisibles.forEach(versiculo => {

        const elemento = document.createElement("article");

        elemento.classList.add("resultado-busqueda");


        // Referencia bíblica.

        const referencia = document.createElement("h3");

        referencia.textContent =
            `${versiculo.libroNombre} ${versiculo.capitulo}:${versiculo.versiculo}`;


        // Texto del versículo.

        const texto = document.createElement("p");

        texto.textContent = versiculo.texto;


        // Botón para abrir el versículo.

        const abrir = document.createElement("button");

        abrir.type = "button";

        abrir.classList.add("menu-item");

        abrir.textContent = "Leer este versículo";

        abrir.addEventListener("click", () => {

            abrirReferencia(
                versiculo.libroId,
                versiculo.capitulo,
                versiculo.versiculo
            );

        });


        elemento.appendChild(referencia);
        elemento.appendChild(texto);
        elemento.appendChild(abrir);

        contenedor.appendChild(elemento);

    });


    // Avisar si hay más coincidencias.

    if (coincidencias.length > LIMITE_RESULTADOS) {

        const aviso = document.createElement("p");

        aviso.classList.add("aviso-resultados");

        aviso.textContent =
            `Se muestran los primeros ${LIMITE_RESULTADOS} resultados. Refina tu búsqueda para encontrar coincidencias más específicas.`;

        contenedor.appendChild(aviso);
    }
}
