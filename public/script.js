// ==========================================
// VARIABLES GENERALES
// ==========================================

const $ = id => document.getElementById(id);

let ocupado = false;
let enviando = false;
let conectado = false;

let firma = "";
let leidos = 0;
let historial = [];

let pendiente = Promise.resolve();

const iniciar = $("iniciar");
const detener = $("detener");
const formulario = $("formulario");
const botonVoz = $("botonVoz");

// ==========================================
// CONFIGURACIÓN DE VOZ
// ==========================================

let vozActiva = false;
let vocesDisponibles = [];
let colaVoz = [];
let reproduciendo = false;
let generacionAudio = 0;
let mensajeActual = null;
let temporizadorAudio = null;

const sintetizador = window.speechSynthesis;

const admiteVoz =
    !!sintetizador &&
    typeof window.SpeechSynthesisUtterance === "function";

// ==========================================
// CARGAR VOCES DEL DISPOSITIVO
// ==========================================

function cargarVoces() {

    if (!admiteVoz) return;

    vocesDisponibles = sintetizador.getVoices();

}

if (admiteVoz) {

    cargarVoces();

    sintetizador.addEventListener(
        "voiceschanged",
        cargarVoces
    );

}

// ==========================================
// SELECCIONAR VOCES MASCULINAS
// ==========================================

function seleccionarVoz(rol) {

    const vocesEspanol = vocesDisponibles.filter(
        voz => /^es/i.test(voz.lang)
    );

    const masculinas = vocesEspanol.filter(voz => {

        const nombre = voz.name.toLowerCase();

        return !/female|femenin/.test(nombre) &&
            /male|masculin|jorge|diego|pablo|juan|carlos|miguel|alvaro|álvaro|raul|raúl|andres|andrés/i.test(nombre);

    });

    const opciones = masculinas.length
        ? masculinas
        : vocesEspanol;

    if (rol === "Ateo") {

        return opciones[0] || null;

    }

    return opciones[1] || opciones[0] || null;

}

// ==========================================
// ACTUALIZAR BOTÓN DE VOZ
// ==========================================

function pintarVoz() {

    botonVoz.disabled = !admiteVoz;

    botonVoz.classList.toggle("activo", vozActiva);

    botonVoz.setAttribute(
        "aria-pressed",
        String(vozActiva)
    );

    if (!admiteVoz) {

        botonVoz.textContent = "Voz no disponible";

        return;

    }

    botonVoz.textContent = vozActiva
        ? "🔊 Desactivar voz"
        : "🔇 Activar voz";

}

// ==========================================
// CANCELAR REPRODUCCIÓN
// ==========================================

function cancelarVoz() {

    generacionAudio++;

    clearTimeout(temporizadorAudio);

    colaVoz = [];

    reproduciendo = false;

    mensajeActual = null;

    if (admiteVoz) {

        try {

            sintetizador.cancel();

        } catch (error) {

            console.warn(error);

        }

    }

    window.Arena?.detener();

}

// ==========================================
// PROCESAR COLA DE VOCES
// ==========================================

function reproducirSiguiente() {

    if (!vozActiva || !admiteVoz) return;

    if (reproduciendo || colaVoz.length === 0) return;

    const elemento = colaVoz.shift();

    const texto = elemento.texto;
    const rol = elemento.rol;

    const esAteo = rol === "Ateo";

    const generacion = generacionAudio;

    reproduciendo = true;

    let finalizado = false;

    function finalizar() {

        if (finalizado || generacion !== generacionAudio) {

            return;

        }

        finalizado = true;

        clearTimeout(temporizadorAudio);

        reproduciendo = false;

        mensajeActual = null;

        window.Arena?.detener();

        setTimeout(reproducirSiguiente, 300);

    }

    try {

        const mensaje = new SpeechSynthesisUtterance(texto);

        mensajeActual = mensaje;

        const voz = seleccionarVoz(rol);

        if (voz) {

            mensaje.voice = voz;

        }

        mensaje.lang = voz?.lang || "es-CO";

        mensaje.volume = 1;

        // ==================================
        // VOZ GRAVE ESTILO DEMONIO FICTICIO
        // ==================================

        if (esAteo) {

            mensaje.pitch = 0.25;

            mensaje.rate = 0.78;

        }

        // ==================================
        // VOZ SERENA ESTILO SACERDOTE
        // ==================================

        else {

            mensaje.pitch = 0.90;

            mensaje.rate = 0.88;

        }

        // Iniciar animaciones al comenzar el audio.

        mensaje.onstart = () => {

            if (generacion !== generacionAudio) return;

            window.Arena?.hablar(texto, rol);

        };

        // Detener animaciones al terminar el audio.

        mensaje.onend = finalizar;

        mensaje.onerror = () => {

            if (generacion !== generacionAudio) return;

            window.Arena?.mostrar(texto, rol, false);

            finalizar();

        };

        // Protección si el navegador no notifica
        // correctamente la finalización del audio.

        temporizadorAudio = setTimeout(() => {

            if (generacion !== generacionAudio) return;

            try {

                sintetizador.cancel();

            } catch (error) {

                console.warn(error);

            }

            finalizar();

        }, Math.max(30000, texto.length * 250));

        sintetizador.speak(mensaje);

    } catch (error) {

        console.warn("Error de reproducción:", error);

        window.Arena?.mostrar(texto, rol, false);

        finalizar();

    }

}

// ==========================================
// AGREGAR MENSAJE A LA COLA DE VOZ
// ==========================================

function hablar(texto, rol) {

    if (!vozActiva || !admiteVoz) return;

    colaVoz.push({

        texto,

        rol

    });

    reproducirSiguiente();

}

// ==========================================
// ACTIVAR Y DESACTIVAR AUDIO
// ==========================================

botonVoz.addEventListener("click", () => {

    if (!admiteVoz) return;

    vozActiva = !vozActiva;

    pintarVoz();

    if (vozActiva) {

        cargarVoces();

        hablar(
            "Audio del debate activado.",
            "Católico"
        );

    } else {

        cancelarVoz();

    }

});

pintarVoz();

// ==========================================
// COMUNICACIÓN HTTP
// ==========================================

async function api(ruta, body) {

    const opciones = {

        method: body === undefined ? "GET" : "POST",

        credentials: "same-origin",

        cache: "no-store"

    };

    if (body !== undefined) {

        opciones.headers = {

            "Content-Type": "application/json"

        };

        opciones.body = JSON.stringify(body);

    }

    const respuesta = await fetch(
        "/api/" + ruta,
        opciones
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {

        throw new Error(

            datos.error ||
            datos.mensaje ||
            `Error HTTP ${respuesta.status}`

        );

    }

    return datos;

}

// ==========================================
// ACTUALIZAR TEXTO DE LA INTERFAZ
// ==========================================

function texto(id, valor) {

    const elemento = $(id);

    if (elemento) {

        elemento.textContent = valor;

    }

}

// ==========================================
// CONTROLAR BOTONES
// ==========================================

function botones() {

    iniciar.disabled = ocupado || enviando;

    detener.disabled = !ocupado || enviando;

}

// ==========================================
// MOSTRAR HISTORIAL DE MENSAJES
// ==========================================

function pintarMensajes(mensajes) {

    const nuevaFirma = JSON.stringify(mensajes);

    if (firma === nuevaFirma) return;

    firma = nuevaFirma;

    $("mensajes").replaceChildren();

    for (const mensaje of mensajes) {

        const articulo = document.createElement("article");

        articulo.className = mensaje.rol === "Ateo"

            ? "mensaje ateo"

            : "mensaje catolico";

        const titulo = document.createElement("h3");

        titulo.textContent = "IA " + mensaje.rol;

        const contenido = document.createElement("p");

        contenido.textContent = mensaje.texto;

        const repetir = document.createElement("button");

        repetir.type = "button";

        repetir.className = "repetir-voz";

        repetir.textContent = "🔊 Escuchar respuesta";

        repetir.disabled = !admiteVoz;

        repetir.addEventListener("click", () => {

            vozActiva = true;

            pintarVoz();

            cancelarVoz();

            hablar(mensaje.texto, mensaje.rol);

        });

        articulo.append(

            titulo,

            contenido,

            repetir

        );

        $("mensajes").append(articulo);

    }

}

// ==========================================
// ACTUALIZAR ESTADO DEL DEBATE
// ==========================================

function pintar(datos) {

    conectado = true;

    ocupado = !!datos.ejecutando;

    texto("estado", datos.estado || "Servidor conectado");

    texto(

        "cola",

        datos.posicionCola

            ? `Posición en cola: ${datos.posicionCola}`

            : ""

    );

    texto(

        "solicitudes",

        `${datos.solicitudes}/${datos.maximo}`

    );

    texto(

        "consumo",

        `${datos.consumoDiario}/${datos.limiteDiario}`

    );

    texto("tokens", datos.tokens);

    texto("intervalo", datos.intervalo + " s");

    const mensajes = Array.isArray(datos.mensajes)

        ? datos.mensajes

        : [];

    const claves = mensajes.map(

        mensaje => JSON.stringify(mensaje)

    );

    const cambioDebate = historial.some(

        (mensaje, indice) => mensaje !== claves[indice]

    );

    if (cambioDebate) {

        leidos = 0;

        cancelarVoz();

        window.Arena?.reiniciar();

    }

    pintarMensajes(mensajes);

    // Reproducir únicamente mensajes nuevos.

    for (let i = leidos; i < mensajes.length; i++) {

        const mensaje = mensajes[i];

        if (vozActiva && admiteVoz) {

            hablar(mensaje.texto, mensaje.rol);

        } else {

            window.Arena?.mostrar(

                mensaje.texto,

                mensaje.rol,

                true

            );

        }

    }

    if (!ocupado && mensajes.length === 0) {

        window.Arena?.reiniciar();

    }

    leidos = mensajes.length;

    historial = claves;

    botones();

}

// ==========================================
// CONSULTAR ESTADO DEL SERVIDOR
// ==========================================

async function actualizar() {

    try {

        const datos = await api("estado");

        pintar(datos);

    } catch (error) {

        conectado = false;

        texto(

            "estado",

            "Sin conexión: " + error.message

        );

        botones();

    }

}

// ==========================================
// INICIAR Y DETENER DEBATE
// ==========================================

async function accion(ruta, body) {

    if (enviando) return;

    enviando = true;

    botones();

    texto("error", "");

    try {

        await pendiente;

        if (!conectado) {

            pintar(await api("estado"));

        }

        await api(ruta, body);

        cancelarVoz();

        if (ruta === "iniciar") {

            leidos = 0;

            historial = [];

            firma = "";

            $("mensajes").replaceChildren();

            window.Arena?.reiniciar();

        }

        await actualizar();

        if (ruta === "detener") {

            cancelarVoz();

        }

    } catch (error) {

        texto("error", error.message);

    } finally {

        enviando = false;

        botones();

    }

}

// ==========================================
// EVENTO DE INICIO
// ==========================================

formulario.addEventListener("submit", evento => {

    evento.preventDefault();

    const tema = $("tema").value.trim();

    const turnos = Number($("turnos").value);

    if (!tema) {

        texto("error", "Debes escribir un tema.");

        return;

    }

    if (![2, 4, 6, 8, 10].includes(turnos)) {

        texto("error", "Número de intervenciones inválido.");

        return;

    }

    void accion("iniciar", {

        tema,

        turnos

    });

});

// ==========================================
// EVENTO DE DETENCIÓN
// ==========================================

detener.addEventListener("click", () => {

    cancelarVoz();

    void accion("detener", {});

});

// ==========================================
// ACTUALIZACIÓN AUTOMÁTICA
// ==========================================

async function ciclo() {

    if (!enviando) {

        pendiente = actualizar();

        await pendiente;

    }

    setTimeout(ciclo, 2000);

}

botones();

void ciclo();