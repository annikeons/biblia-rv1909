
// ================================================
// 0. VARIABLES GLOBALES
// ================================================

let catalogoCompleto = null;

const TAMANO_INICIAL = 20;
const TAMANO_MINIMO = 14;
const TAMANO_MAXIMO = 32;

let tamanoLetra = Number(
    localStorage.getItem("tamanoLetraBiblia")
) || TAMANO_INICIAL;

const CLAVE_PROGRESO = "progresoLecturaBiblia";
const CLAVE_FAVORITOS = "versiculosFavoritos";
const CLAVE_NOTAS = "notasPersonalesBiblia";


// ================================================
// 1. GESTIONAR EL PROGRESO DE LECTURA
// ================================================

function guardarProgreso(libro, numero, testamento) {

    const progreso = {
        libroId: libro.id,
        libroNombre: libro.nombre,
        capitulo: numero,
        testamentoId: testamento.id,
        fecha: new Date().toISOString()
    };

    localStorage.setItem(CLAVE_PROGRESO, JSON.stringify(progreso));
    console.log("Progreso guardado:", progreso);
}


function obtenerProgreso() {

    try {
        const guardado = localStorage.getItem(CLAVE_PROGRESO);
        return guardado ? JSON.parse(guardado) : null;

    } catch (error) {
        console.error("No se pudo recuperar el progreso:", error);
        return null;
    }
}


function buscarLibroPorId(libroId) {

    for (const testamento of catalogoCompleto.testamentos) {

        const libro = testamento.libros.find(
            item => item.id === libroId
        );

        if (libro) return { libro, testamento };
    }

    return null;
}


function crearBotonContinuar() {

    const progreso = obtenerProgreso();

    if (!progreso) return null;

    const resultado = buscarLibroPorId(progreso.libroId);

    if (!resultado) return null;

    const { libro, testamento } = resultado;
    const capitulo = Number(progreso.capitulo);

    if (
        !Number.isInteger(capitulo) ||
        capitulo < 1 ||
        capitulo > libro.capitulos
    ) {
        return null;
    }

    const boton = crearBoton(
        `▶ Continuar leyendo: ${libro.nombre} ${capitulo}`
    );

    boton.addEventListener("click", () => {
        cargarCapitulo(libro, capitulo, testamento);
    });

    return boton;
}


// ================================================
// 2. GESTIONAR LOS VERSÍCULOS FAVORITOS
// ================================================

function obtenerFavoritos() {

    try {
        const guardados = localStorage.getItem(CLAVE_FAVORITOS);

        if (!guardados) return [];

        const favoritos = JSON.parse(guardados);

        return Array.isArray(favoritos) ? favoritos : [];

    } catch (error) {
        console.error("No se pudieron recuperar los favoritos:", error);
        return [];
    }
}


function guardarFavoritos(favoritos) {

    localStorage.setItem(
        CLAVE_FAVORITOS,
        JSON.stringify(favoritos)
    );
}


function crearIdFavorito(libro, capitulo, versiculo) {
    return `${libro.id}-${capitulo}-${versiculo}`;
}


function esFavorito(libro, capitulo, versiculo) {

    const id = crearIdFavorito(libro, capitulo, versiculo);

    return obtenerFavoritos().some(
        favorito => favorito.id === id
    );
}


function alternarFavorito(libro, capitulo, testamento, versiculo) {

    const favoritos = obtenerFavoritos();

    const id = crearIdFavorito(
        libro,
        capitulo,
        versiculo.numero
    );

    const indice = favoritos.findIndex(
        favorito => favorito.id === id
    );

    if (indice !== -1) {

        favoritos.splice(indice, 1);
        guardarFavoritos(favoritos);

        console.log("Favorito eliminado:", id);
        return false;
    }

    const nuevoFavorito = {
        id,
        libroId: libro.id,
        libroNombre: libro.nombre,
        testamentoId: testamento.id,
        capitulo,
        versiculo: versiculo.numero,
        texto: versiculo.texto,
        fecha: new Date().toISOString()
    };

    favoritos.push(nuevoFavorito);
    guardarFavoritos(favoritos);

    console.log("Favorito guardado:", nuevoFavorito);

    return true;
}


function crearBotonFavoritos() {

    const favoritos = obtenerFavoritos();

    const boton = crearBoton(
        `★ Mis favoritos (${favoritos.length})`
    );

    boton.addEventListener("click", mostrarFavoritos);

    return boton;
}


// ================================================
// 3. MOSTRAR LOS VERSÍCULOS FAVORITOS
// ================================================

function mostrarFavoritos() {

    const contenedor = document.getElementById("catalogo-biblia");
    const lector = document.getElementById("lector-biblia");

    contenedor.style.display = "none";
    lector.style.display = "block";
    lector.innerHTML = "";

    const volver = crearBoton("← Volver al menú principal");
    volver.addEventListener("click", cargarCatalogo);

    lector.appendChild(volver);

    const titulo = document.createElement("h2");
    titulo.textContent = "Mis versículos favoritos";
    lector.appendChild(titulo);

    const favoritos = obtenerFavoritos();

    if (favoritos.length === 0) {

        const mensaje = document.createElement("p");
        mensaje.textContent =
            "Todavía no tienes versículos favoritos. Puedes guardar uno utilizando la estrella que aparece junto a cada versículo.";

        lector.appendChild(mensaje);
        return;
    }

    favoritos.slice().reverse().forEach(favorito => {

        const elemento = document.createElement("div");
        elemento.classList.add("elemento-favorito");

        const referencia = document.createElement("h3");
        referencia.textContent =
            `${favorito.libroNombre} ${favorito.capitulo}:${favorito.versiculo}`;

        const texto = document.createElement("p");
        texto.textContent = favorito.texto;

        const abrir = crearBoton("Leer este versículo");

        abrir.addEventListener("click", () => {
            abrirReferencia(
                favorito.libroId,
                favorito.capitulo,
                favorito.versiculo
            );
        });

        const eliminar = crearBoton("Quitar de favoritos");

        eliminar.addEventListener("click", () => {

            const actualizados = obtenerFavoritos().filter(
                item => item.id !== favorito.id
            );

            guardarFavoritos(actualizados);
            mostrarFavoritos();
        });

        elemento.appendChild(referencia);
        elemento.appendChild(texto);
        elemento.appendChild(abrir);
        elemento.appendChild(eliminar);

        lector.appendChild(elemento);
    });
}


// ================================================
// 4. GESTIONAR LAS NOTAS PERSONALES
// ================================================

function obtenerNotas() {

    try {
        const guardadas = localStorage.getItem(CLAVE_NOTAS);

        if (!guardadas) return [];

        const notas = JSON.parse(guardadas);

        return Array.isArray(notas) ? notas : [];

    } catch (error) {
        console.error("No se pudieron recuperar las notas:", error);
        return [];
    }
}


function guardarNotas(notas) {

    localStorage.setItem(
        CLAVE_NOTAS,
        JSON.stringify(notas)
    );
}


function crearIdNota(libro, capitulo, versiculo) {
    return `${libro.id}-${capitulo}-${versiculo}`;
}


function obtenerNota(libro, capitulo, versiculo) {

    const id = crearIdNota(libro, capitulo, versiculo);

    return obtenerNotas().find(
        nota => nota.id === id
    ) || null;
}


function guardarNotaVersiculo(
    libro,
    capitulo,
    testamento,
    versiculo,
    contenido
) {

    const notas = obtenerNotas();

    const id = crearIdNota(
        libro,
        capitulo,
        versiculo.numero
    );

    const indice = notas.findIndex(
        nota => nota.id === id
    );

    const notaActualizada = {
        id,
        libroId: libro.id,
        libroNombre: libro.nombre,
        testamentoId: testamento.id,
        capitulo,
        versiculo: versiculo.numero,
        textoVersiculo: versiculo.texto,
        contenido,
        fecha: new Date().toISOString()
    };

    if (indice !== -1) {
        notas[indice] = notaActualizada;
    } else {
        notas.push(notaActualizada);
    }

    guardarNotas(notas);

    console.log("Nota guardada:", notaActualizada);
}


function eliminarNotaVersiculo(libro, capitulo, versiculo) {

    const id = crearIdNota(libro, capitulo, versiculo);

    const notasActualizadas = obtenerNotas().filter(
        nota => nota.id !== id
    );

    guardarNotas(notasActualizadas);

    console.log("Nota eliminada:", id);
}


function crearBotonNotas() {

    const notas = obtenerNotas();

    const boton = crearBoton(`✎ Mis notas (${notas.length})`);

    boton.addEventListener("click", mostrarNotas);

    return boton;
}


// ================================================
// 5. MOSTRAR TODAS LAS NOTAS
// ================================================

function mostrarNotas() {

    const contenedor = document.getElementById("catalogo-biblia");
    const lector = document.getElementById("lector-biblia");

    contenedor.style.display = "none";
    lector.style.display = "block";
    lector.innerHTML = "";

    const volver = crearBoton("← Volver al menú principal");
    volver.addEventListener("click", cargarCatalogo);

    lector.appendChild(volver);

    const titulo = document.createElement("h2");
    titulo.textContent = "Mis notas personales";
    lector.appendChild(titulo);

    const notas = obtenerNotas();

    if (notas.length === 0) {

        const mensaje = document.createElement("p");
        mensaje.textContent =
            "Todavía no tienes notas. Puedes escribir una reflexión utilizando el botón de notas junto a cada versículo.";

        lector.appendChild(mensaje);
        return;
    }

    notas.slice().reverse().forEach(nota => {

        const elemento = document.createElement("div");
        elemento.classList.add("elemento-favorito");

        const referencia = document.createElement("h3");
        referencia.textContent =
            `${nota.libroNombre} ${nota.capitulo}:${nota.versiculo}`;

        const textoVersiculo = document.createElement("p");
        textoVersiculo.textContent = nota.textoVersiculo;

        const etiqueta = document.createElement("strong");
        etiqueta.textContent = "Mi reflexión:";

        const contenido = document.createElement("p");
        contenido.textContent = nota.contenido;

        const abrir = crearBoton("Leer este versículo");

        abrir.addEventListener("click", () => {
            abrirReferencia(
                nota.libroId,
                nota.capitulo,
                nota.versiculo
            );
        });

        const eliminar = crearBoton("Eliminar nota");

        eliminar.addEventListener("click", () => {
            eliminarNotaVersiculo(
                { id: nota.libroId },
                nota.capitulo,
                nota.versiculo
            );

            mostrarNotas();
        });

        elemento.appendChild(referencia);
        elemento.appendChild(textoVersiculo);
        elemento.appendChild(etiqueta);
        elemento.appendChild(contenido);
        elemento.appendChild(abrir);
        elemento.appendChild(eliminar);

        lector.appendChild(elemento);
    });
}


// ================================================
// 6. ABRIR UNA REFERENCIA BÍBLICA
// ================================================

async function abrirReferencia(libroId, capitulo, versiculo) {

    const resultado = buscarLibroPorId(libroId);

    if (!resultado) return;

    const { libro, testamento } = resultado;

    await cargarCapitulo(
        libro,
        Number(capitulo),
        testamento
    );

    const elemento = document.getElementById(
        `versiculo-${versiculo}`
    );

    if (elemento) {
        elemento.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
}


// ================================================
// 7. CARGAR EL CATÁLOGO BÍBLICO
// ================================================

async function cargarCatalogo() {

    try {

        const respuesta = await fetch("./datos/libros.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el catálogo.");
        }

        const catalogo = await respuesta.json();

        catalogoCompleto = catalogo;

        const contenedor = document.getElementById("catalogo-biblia");

        if (!contenedor) {
            throw new Error("No se encontró el contenedor del catálogo.");
        }

        let lector = document.getElementById("lector-biblia");

        if (!lector) {
            lector = document.createElement("div");
            lector.id = "lector-biblia";
            lector.classList.add("lector-biblia");

            contenedor.insertAdjacentElement("afterend", lector);
        }

        lector.style.display = "none";
        contenedor.style.display = "flex";
        contenedor.innerHTML = "";

        crearBuscador();

        const continuar = crearBotonContinuar();

        if (continuar) {
            contenedor.appendChild(continuar);
        }

        contenedor.appendChild(crearBotonFavoritos());
        contenedor.appendChild(crearBotonNotas());

        catalogo.testamentos.forEach(testamento => {

            const boton = crearBoton(testamento.nombre);

            boton.addEventListener("click", () => {
                mostrarLibros(testamento);
            });

            contenedor.appendChild(boton);
        });

        const libros = catalogo.testamentos.flatMap(
            testamento => testamento.libros
        );

        console.log("Catálogo cargado correctamente.");
        console.log("Versión:", catalogo.version);
        console.log("Total de libros:", libros.length);

    } catch (error) {
        console.error("Error al cargar la Biblia:", error);
    }
}


// ================================================
// 8. CREAR BOTONES
// ================================================

function crearBoton(texto) {

    const boton = document.createElement("button");

    boton.classList.add("menu-item");
    boton.textContent = texto;

    return boton;
}


// ================================================
// 9. MOSTRAR LOS LIBROS DE UN TESTAMENTO
// ================================================

function mostrarLibros(testamento) {

    const contenedor = document.getElementById("catalogo-biblia");

    contenedor.innerHTML = "";
    contenedor.style.display = "flex";

    const volver = crearBoton("← Volver a testamentos");

    volver.addEventListener("click", cargarCatalogo);

    contenedor.appendChild(volver);

    testamento.libros.forEach(libro => {

        const boton = crearBoton(libro.nombre);

        boton.addEventListener("click", () => {
            mostrarCapitulos(libro, testamento);
        });

        contenedor.appendChild(boton);
    });
}


// ================================================
// 10. MOSTRAR LOS CAPÍTULOS DE UN LIBRO
// ================================================

function mostrarCapitulos(libro, testamento) {

    const contenedor = document.getElementById("catalogo-biblia");

    contenedor.innerHTML = "";
    contenedor.style.display = "flex";

    const volver = crearBoton("← Volver a libros");

    volver.addEventListener("click", () => {
        mostrarLibros(testamento);
    });

    contenedor.appendChild(volver);


    // BOTÓN DE DESCARGA DEL LIBRO COMPLETO.

    const botonDescargar = crearBoton("↓ Descargar libro completo");

    const zonaDescarga = document.createElement("section");
    zonaDescarga.classList.add("zona-descarga");

    const estadoDescarga = document.createElement("p");
    estadoDescarga.textContent =
        "Descarga los capítulos y las guías disponibles para leer sin conexión.";

    const barraDescarga = document.createElement("progress");
    barraDescarga.max = libro.capitulos;
    barraDescarga.value = 0;
    barraDescarga.hidden = true;

    botonDescargar.addEventListener("click", async () => {

        botonDescargar.disabled = true;
        botonDescargar.textContent = "Descargando libro...";

        barraDescarga.hidden = false;
        barraDescarga.value = 0;

        estadoDescarga.textContent =
            "Preparando la descarga...";

        try {

            const resultado = await descargarLibroCompleto(
                libro,
                progreso => {

                    barraDescarga.max = progreso.total;
                    barraDescarga.value = progreso.descargados;

                    estadoDescarga.textContent =
                        `Capítulos: ${progreso.descargados}/${progreso.total} · Guías descargadas: ${progreso.guiasDescargadas}`;
                }
            );

            estadoDescarga.textContent =
                `Descarga completada: ${resultado.capitulosDescargados} capítulos y ${resultado.guiasDescargadas} guías. Ya puedes leer este libro sin conexión.`;

            botonDescargar.textContent = "Descarga completada";

            console.log(
                `Descarga completada: ${libro.nombre}`,
                resultado
            );

        } catch (error) {

            console.error("Error durante la descarga del libro:", error);

            estadoDescarga.textContent =
                "La descarga se interrumpió. Comprueba tu conexión y pulsa el botón para reintentar. Los archivos que ya se descargaron se conservarán.";

            botonDescargar.textContent = "Reintentar descarga";
            botonDescargar.disabled = false;
        }
    });

    zonaDescarga.appendChild(botonDescargar);
    zonaDescarga.appendChild(barraDescarga);
    zonaDescarga.appendChild(estadoDescarga);

    contenedor.appendChild(zonaDescarga);


    // BOTONES DE LOS CAPÍTULOS.

    for (let numero = 1; numero <= libro.capitulos; numero++) {

        const boton = crearBoton(`Capítulo ${numero}`);

        boton.addEventListener("click", () => {
            cargarCapitulo(libro, numero, testamento);
        });

        contenedor.appendChild(boton);
    }
}


// ================================================
// 10.1. CARGAR UNA GUÍA DE ESTUDIO
// ================================================

async function cargarGuiaEstudio(libro, numero) {

    const ruta = `./datos/guias/${libro.id}/${numero}.json`;

    const respuesta = await fetch(ruta);

    if (respuesta.status === 404) {
        return null;
    }

    if (!respuesta.ok) {
        throw new Error("No se pudo cargar la guía de estudio.");
    }

    const guia = await respuesta.json();

    if (!guia || typeof guia !== "object") {
        throw new Error("El archivo de la guía tiene un formato incorrecto.");
    }

    return guia;
}


// ================================================
// 10.1.1. DESCARGAR UN LIBRO COMPLETO
// ================================================

async function descargarLibroCompleto(libro, actualizarProgreso) {

    let capitulosDescargados = 0;
    let guiasDescargadas = 0;

    for (let numero = 1; numero <= libro.capitulos; numero++) {

        // DESCARGAR CAPÍTULO.

        const rutaCapitulo =
            `./datos/biblia/${libro.id}/${numero}.json`;

        const respuestaCapitulo = await fetch(rutaCapitulo);

        if (!respuestaCapitulo.ok) {
            throw new Error(
                `No se pudo descargar ${libro.nombre} ${numero}.`
            );
        }

        await respuestaCapitulo.json();

        capitulosDescargados++;

        actualizarProgreso({
            descargados: capitulosDescargados,
            total: libro.capitulos,
            guiasDescargadas
        });


        // DESCARGAR GUÍA, SI EXISTE.

        const rutaGuia =
            `./datos/guias/${libro.id}/${numero}.json`;

        const respuestaGuia = await fetch(rutaGuia);

        if (respuestaGuia.status === 404) {
            continue;
        }

        if (!respuestaGuia.ok) {
            throw new Error(
                `No se pudo descargar la guía de ${libro.nombre} ${numero}.`
            );
        }

        const guia = await respuestaGuia.json();

        if (!guia || typeof guia !== "object") {
            throw new Error(
                `La guía de ${libro.nombre} ${numero} tiene un formato incorrecto.`
            );
        }

        guiasDescargadas++;

        actualizarProgreso({
            descargados: capitulosDescargados,
            total: libro.capitulos,
            guiasDescargadas
        });
    }

    return {
        capitulosDescargados,
        guiasDescargadas
    };
}


// ================================================
// 10.2. MOSTRAR EL CONTENIDO DE LA GUÍA
// ================================================

function mostrarContenidoGuia(guia, contenedor) {

    contenedor.innerHTML = "";

    const titulo = document.createElement("h3");
    titulo.textContent = guia.titulo || "Guía de estudio";
    contenedor.appendChild(titulo);

    const introduccion = guia.introduccion?.trim();

    if (introduccion) {

        const subtitulo = document.createElement("h4");
        subtitulo.textContent = "Introducción";

        const texto = document.createElement("p");
        texto.textContent = introduccion;

        contenedor.appendChild(subtitulo);
        contenedor.appendChild(texto);
    }

    const secciones = Array.isArray(guia.secciones)
        ? guia.secciones
        : [];

    let seccionesPreparadas = 0;

    secciones.forEach(seccion => {

        if (!seccion.contenido?.trim()) return;

        seccionesPreparadas++;

        const bloque = document.createElement("section");
        bloque.classList.add("seccion-guia");

        const tituloSeccion = document.createElement("h4");
        tituloSeccion.textContent = seccion.titulo || "Apartado";

        const contenido = document.createElement("p");
        contenido.textContent = seccion.contenido;

        bloque.appendChild(tituloSeccion);
        bloque.appendChild(contenido);

        contenedor.appendChild(bloque);
    });

    const referencias = Array.isArray(guia.referenciasRelacionadas)
        ? guia.referenciasRelacionadas
        : [];

    if (referencias.length > 0) {

        const tituloReferencias = document.createElement("h4");
        tituloReferencias.textContent = "Referencias relacionadas";

        const lista = document.createElement("ul");

        referencias.forEach(referencia => {

            const elemento = document.createElement("li");

            elemento.textContent =
                typeof referencia === "string"
                    ? referencia
                    : referencia.referencia || referencia.texto || "";

            lista.appendChild(elemento);
        });

        contenedor.appendChild(tituloReferencias);
        contenedor.appendChild(lista);
    }

    const preguntas = Array.isArray(guia.preguntasParaReflexionar)
        ? guia.preguntasParaReflexionar
        : [];

    if (preguntas.length > 0) {

        const tituloPreguntas = document.createElement("h4");
        tituloPreguntas.textContent = "Preguntas para reflexionar";

        const lista = document.createElement("ol");

        preguntas.forEach(pregunta => {

            const elemento = document.createElement("li");

            elemento.textContent =
                typeof pregunta === "string"
                    ? pregunta
                    : pregunta.pregunta || "";

            lista.appendChild(elemento);
        });

        contenedor.appendChild(tituloPreguntas);
        contenedor.appendChild(lista);
    }

    if (
        seccionesPreparadas === 0 &&
        !introduccion &&
        referencias.length === 0 &&
        preguntas.length === 0
    ) {

        const mensaje = document.createElement("p");

        mensaje.textContent =
            "Esta guía todavía está en preparación. Estamos trabajando en su contenido.";

        contenedor.appendChild(mensaje);
    }

    if (guia.estado === "pendiente" && seccionesPreparadas === 0) {

        const estado = document.createElement("p");
        estado.classList.add("estado-guia");
        estado.textContent = "Estado: guía pendiente de elaboración.";

        contenedor.appendChild(estado);
    }
}


// ================================================
// 10.3. CREAR EL PANEL DE ESTUDIO
// ================================================

function crearPanelGuia(libro, numero) {

    const contenedor = document.createElement("section");
    contenedor.classList.add("panel-guia");

    const boton = crearBoton("Comprender este pasaje");

    boton.classList.add("boton-guia");

    const contenido = document.createElement("div");
    contenido.classList.add("contenido-guia");
    contenido.style.display = "none";

    let guiaCargada = false;
    let cargando = false;

    boton.addEventListener("click", async () => {

        const estaAbierto = contenido.style.display !== "none";

        if (estaAbierto) {
            contenido.style.display = "none";
            return;
        }

        contenido.style.display = "block";

        if (guiaCargada || cargando) return;

        cargando = true;
        contenido.innerHTML = "<p>Cargando guía de estudio...</p>";

        try {

            const guia = await cargarGuiaEstudio(libro, numero);

            if (!guia) {

                contenido.innerHTML = "";

                const mensaje = document.createElement("p");
                mensaje.textContent =
                    "Todavía no hay una guía de estudio disponible para este capítulo.";

                contenido.appendChild(mensaje);

            } else {

                mostrarContenidoGuia(guia, contenido);
            }

            guiaCargada = true;

        } catch (error) {

            console.error("Error al mostrar la guía:", error);

            contenido.innerHTML = "";

            const mensaje = document.createElement("p");
            mensaje.textContent =
                "No se pudo cargar la guía. Comprueba que el archivo esté disponible.";

            contenido.appendChild(mensaje);

        } finally {
            cargando = false;
        }
    });

    contenedor.appendChild(boton);
    contenedor.appendChild(contenido);

    return contenedor;
}


// ================================================
// 11. CARGAR EL CONTENIDO DE UN CAPÍTULO
// ================================================

async function cargarCapitulo(libro, numero, testamento) {

    const contenedor = document.getElementById("catalogo-biblia");
    const lector = document.getElementById("lector-biblia");

    contenedor.style.display = "none";
    lector.style.display = "block";

    lector.innerHTML = "<p>Cargando capítulo...</p>";

    try {

        const ruta = `./datos/biblia/${libro.id}/${numero}.json`;

        const respuesta = await fetch(ruta);

        if (!respuesta.ok) {
            throw new Error(
                `No se pudo cargar ${libro.nombre} ${numero}.`
            );
        }

        const capitulo = await respuesta.json();

        guardarProgreso(libro, numero, testamento);

        mostrarTextoCapitulo(capitulo, libro, numero, testamento);

    } catch (error) {

        console.error("Error al cargar el capítulo:", error);

        lector.innerHTML = "";

        const mensaje = document.createElement("p");
        mensaje.textContent =
            "No se pudo cargar este capítulo. Comprueba que el archivo JSON exista.";

        const volver = crearBoton("← Volver a capítulos");

        volver.addEventListener("click", () => {

            lector.style.display = "none";
            contenedor.style.display = "flex";

            mostrarCapitulos(libro, testamento);
        });

        lector.appendChild(mensaje);
        lector.appendChild(volver);
    }
}


// ================================================
// 12. CAMBIAR EL TAMAÑO DE LETRA
// ================================================

function actualizarTamanoLetra() {

    const texto = document.querySelector(".texto-capitulo");
    const indicador = document.getElementById("tamano-actual");

    if (texto) {
        texto.style.fontSize = `${tamanoLetra}px`;
    }

    if (indicador) {
        indicador.textContent = `${tamanoLetra}px`;
    }

    localStorage.setItem("tamanoLetraBiblia", tamanoLetra);
}


function crearControlesLectura() {

    const controles = document.createElement("div");
    controles.classList.add("controles-lectura");

    const etiqueta = document.createElement("span");
    etiqueta.textContent = "Tamaño de letra";
    etiqueta.classList.add("etiqueta-tamano");

    const botonReducir = crearBoton("A−");
    botonReducir.classList.add("boton-tamano");

    const indicador = document.createElement("span");
    indicador.id = "tamano-actual";
    indicador.classList.add("tamano-actual");

    const botonAumentar = crearBoton("A+");
    botonAumentar.classList.add("boton-tamano");

    botonReducir.disabled = tamanoLetra <= TAMANO_MINIMO;
    botonAumentar.disabled = tamanoLetra >= TAMANO_MAXIMO;

    botonReducir.addEventListener("click", () => {

        if (tamanoLetra > TAMANO_MINIMO) {
            tamanoLetra--;
            actualizarTamanoLetra();
            actualizarEstadoControles();
        }
    });

    botonAumentar.addEventListener("click", () => {

        if (tamanoLetra < TAMANO_MAXIMO) {
            tamanoLetra++;
            actualizarTamanoLetra();
            actualizarEstadoControles();
        }
    });

    function actualizarEstadoControles() {
        botonReducir.disabled = tamanoLetra <= TAMANO_MINIMO;
        botonAumentar.disabled = tamanoLetra >= TAMANO_MAXIMO;
    }

    indicador.textContent = `${tamanoLetra}px`;

    controles.appendChild(etiqueta);
    controles.appendChild(botonReducir);
    controles.appendChild(indicador);
    controles.appendChild(botonAumentar);

    return controles;
}


// ================================================
// 13. CREAR EL EDITOR DE NOTAS DE UN VERSÍCULO
// ================================================

function crearEditorNota(
    libro,
    capitulo,
    testamento,
    versiculo,
    botonNota
) {

    const editor = document.createElement("div");
    editor.classList.add("editor-nota");
    editor.style.display = "none";

    const etiqueta = document.createElement("label");
    etiqueta.textContent = "Mi reflexión personal";

    const campo = document.createElement("textarea");
    campo.classList.add("campo-nota");
    campo.placeholder = "Escribe aquí tu reflexión sobre este versículo...";
    campo.rows = 4;

    const estado = document.createElement("p");
    estado.classList.add("estado-nota");

    const guardar = crearBoton("Guardar nota");
    guardar.classList.add("boton-guardar-nota");

    const cancelar = crearBoton("Cancelar");
    cancelar.classList.add("boton-cancelar-nota");

    const eliminar = crearBoton("Eliminar nota");
    eliminar.classList.add("boton-eliminar-nota");


    function actualizarEstadoNota() {

        const nota = obtenerNota(
            libro,
            capitulo,
            versiculo.numero
        );

        botonNota.textContent = nota ? "✎" : "＋";

        botonNota.title = nota
            ? "Editar mi nota"
            : "Añadir una nota";

        botonNota.setAttribute(
            "aria-label",
            nota ? "Editar mi nota" : "Añadir una nota"
        );

        eliminar.style.display = nota ? "inline-block" : "none";
    }


    function cerrarEditor() {

        editor.style.display = "none";
        estado.textContent = "";

        campo.value = obtenerNota(
            libro,
            capitulo,
            versiculo.numero
        )?.contenido || "";

        actualizarEstadoNota();
    }


    botonNota.addEventListener("click", () => {

        const estaAbierto = editor.style.display !== "none";

        if (estaAbierto) {
            cerrarEditor();

        } else {

            const nota = obtenerNota(
                libro,
                capitulo,
                versiculo.numero
            );

            campo.value = nota ? nota.contenido : "";
            estado.textContent = "";

            actualizarEstadoNota();

            editor.style.display = "block";
        }
    });


    guardar.addEventListener("click", () => {

        const contenido = campo.value.trim();

        if (!contenido) {
            estado.textContent =
                "Escribe algo antes de guardar la nota.";
            return;
        }

        guardarNotaVersiculo(
            libro,
            capitulo,
            testamento,
            versiculo,
            contenido
        );

        estado.textContent = "Nota guardada correctamente.";

        actualizarEstadoNota();
        editor.style.display = "none";
    });


    cancelar.addEventListener("click", cerrarEditor);


    eliminar.addEventListener("click", () => {

        eliminarNotaVersiculo(
            libro,
            capitulo,
            versiculo.numero
        );

        campo.value = "";
        estado.textContent = "Nota eliminada.";

        actualizarEstadoNota();
        editor.style.display = "none";
    });


    editor.appendChild(etiqueta);
    editor.appendChild(campo);
    editor.appendChild(estado);
    editor.appendChild(guardar);
    editor.appendChild(cancelar);
    editor.appendChild(eliminar);

    actualizarEstadoNota();

    return editor;
}


// ================================================
// 14. MOSTRAR LOS VERSÍCULOS Y NAVEGACIÓN
// ================================================

function mostrarTextoCapitulo(capitulo, libro, numero, testamento) {

    const lector = document.getElementById("lector-biblia");

    lector.innerHTML = "";

    const todosLosLibros = catalogoCompleto.testamentos.flatMap(
        testamento => testamento.libros
    );

    const indiceLibro = todosLosLibros.findIndex(
        item => item.id === libro.id
    );


    // CALCULAR CAPÍTULO ANTERIOR.

    let libroAnterior = libro;
    let capituloAnterior = numero - 1;

    if (capituloAnterior < 1 && indiceLibro > 0) {
        libroAnterior = todosLosLibros[indiceLibro - 1];
        capituloAnterior = libroAnterior.capitulos;
    }


    // CALCULAR CAPÍTULO SIGUIENTE.

    let libroSiguiente = libro;
    let capituloSiguiente = numero + 1;

    if (
        capituloSiguiente > libro.capitulos &&
        indiceLibro < todosLosLibros.length - 1
    ) {
        libroSiguiente = todosLosLibros[indiceLibro + 1];
        capituloSiguiente = 1;
    }


    // BOTÓN PARA REGRESAR.

    const volver = crearBoton("← Volver a capítulos");

    volver.addEventListener("click", () => {

        lector.style.display = "none";

        const contenedor = document.getElementById("catalogo-biblia");
        contenedor.style.display = "flex";

        mostrarCapitulos(libro, testamento);
    });

    lector.appendChild(volver);


    // ENCABEZADO DEL CAPÍTULO.

    const encabezado = document.createElement("header");
    encabezado.classList.add("lector-cabecera");

    const titulo = document.createElement("h2");
    titulo.textContent = `${capitulo.libro} ${capitulo.capitulo}`;

    const version = document.createElement("p");
    version.textContent = capitulo.version;

    encabezado.appendChild(titulo);
    encabezado.appendChild(version);

    lector.appendChild(encabezado);


    // CONTROLES DE TAMAÑO DE LETRA.

    const controles = crearControlesLectura();
    lector.appendChild(controles);


    // CONTENEDOR DEL TEXTO BÍBLICO.

    const texto = document.createElement("article");
    texto.classList.add("texto-capitulo");

    capitulo.versiculos.forEach(versiculo => {

        const parrafo = document.createElement("p");
        parrafo.classList.add("versiculo");
        parrafo.id = `versiculo-${versiculo.numero}`;

        const numeroVersiculo = document.createElement("span");
        numeroVersiculo.classList.add("numero-versiculo");
        numeroVersiculo.textContent = versiculo.numero;

        const contenido = document.createElement("span");
        contenido.classList.add("texto-versiculo");
        contenido.textContent = " " + versiculo.texto;


        // BOTÓN DE FAVORITOS.

        const botonFavorito = document.createElement("button");

        botonFavorito.type = "button";
        botonFavorito.classList.add("boton-favorito");

        function actualizarBotonFavorito() {

            const guardado = esFavorito(
                libro,
                numero,
                versiculo.numero
            );

            botonFavorito.textContent = guardado ? "★" : "☆";

            botonFavorito.setAttribute(
                "aria-label",
                guardado
                    ? "Quitar de favoritos"
                    : "Añadir a favoritos"
            );

            botonFavorito.title = guardado
                ? "Quitar de favoritos"
                : "Añadir a favoritos";
        }

        actualizarBotonFavorito();

        botonFavorito.addEventListener("click", () => {

            alternarFavorito(
                libro,
                numero,
                testamento,
                versiculo
            );

            actualizarBotonFavorito();
        });


        // BOTÓN Y EDITOR DE NOTAS.

        const botonNota = document.createElement("button");

        botonNota.type = "button";
        botonNota.classList.add("boton-nota");

        const editorNota = crearEditorNota(
            libro,
            numero,
            testamento,
            versiculo,
            botonNota
        );


        // AGREGAR ELEMENTOS.

        parrafo.appendChild(numeroVersiculo);
        parrafo.appendChild(contenido);
        parrafo.appendChild(botonFavorito);
        parrafo.appendChild(botonNota);

        texto.appendChild(parrafo);
        texto.appendChild(editorNota);
    });

    lector.appendChild(texto);

    actualizarTamanoLetra();


    // PANEL DE GUÍA DE ESTUDIO.

    const panelGuia = crearPanelGuia(libro, numero);
    lector.appendChild(panelGuia);


    // NAVEGACIÓN ENTRE CAPÍTULOS.

    const navegacion = document.createElement("div");
    navegacion.classList.add("navegacion-capitulos");


    // CAPÍTULO ANTERIOR.

    if (numero > 1 || indiceLibro > 0) {

        const anterior = crearBoton("← Capítulo anterior");

        anterior.addEventListener("click", () => {

            const testamentoAnterior = catalogoCompleto.testamentos.find(
                t => t.libros.some(item => item.id === libroAnterior.id)
            );

            cargarCapitulo(
                libroAnterior,
                capituloAnterior,
                testamentoAnterior
            );
        });

        navegacion.appendChild(anterior);
    }


    // CAPÍTULO SIGUIENTE.

    if (
        numero < libro.capitulos ||
        indiceLibro < todosLosLibros.length - 1
    ) {

        const siguiente = crearBoton("Capítulo siguiente →");

        siguiente.addEventListener("click", () => {

            const testamentoSiguiente = catalogoCompleto.testamentos.find(
                t => t.libros.some(item => item.id === libroSiguiente.id)
            );

            cargarCapitulo(
                libroSiguiente,
                capituloSiguiente,
                testamentoSiguiente
            );
        });

        navegacion.appendChild(siguiente);
    }

    lector.appendChild(navegacion);

    console.log(`Capítulo cargado: ${libro.nombre} ${numero}`);
    console.log(`Tamaño de letra: ${tamanoLetra}px`);
}


// ================================================
// 15. INICIAR LA APLICACIÓN
// ================================================

cargarCatalogo();

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./service-worker.js")

            .then(registro => {
                console.log(
                    "Aplicación preparada para funcionar sin conexión."
                );
            })

            .catch(error => {
                console.error(
                    "Error al registrar el Service Worker:",
                    error
                );
            });
    });
}
