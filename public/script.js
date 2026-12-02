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
// VARIABLES DEL SISTEMA DE AUDIO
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
// CONFIGURACIÓN DE VOCES
// ==========================================

const configuracionVoces = {

    Ateo: {

        tono: 0.10,

        velocidad: 0.80,

        volumen: 1

    },

    "Católico": {

        tono: 1.05,

        velocidad: 1.00,

        volumen: 1

    }

};

// ==========================================
// CREAR PANEL DE CONFIGURACIÓN DE VOCES
// ==========================================

const panelVoces = document.createElement("section");

panelVoces.className = "configuracion-voces";

panelVoces.innerHTML = `

    <h2>🎙️ Configuración de personajes</h2>

    <p class="descripcion-voces">

        Personaliza y prueba la voz de cada inteligencia
        artificial antes de iniciar el debate.

    </p>

    <div class="voces-grid">

        <article class="tarjeta-voz voz-ateo">

            <h3>🎙️ IA Ateo</h3>

            <p>Voz profunda estilo demonio ficticio</p>

            <label for="vozAteo">

                Seleccionar voz

            </label>

            <select id="vozAteo"></select>

            <label for="tonoAteo">

                Tono:

                <span id="valorTonoAteo">0.10</span>

            </label>

            <input

                id="tonoAteo"

                type="range"

                min="0"

                max="2"

                step="0.05"

                value="0.10"

            >

            <label for="velocidadAteo">

                Velocidad:

                <span id="valorVelocidadAteo">0.80</span>

            </label>

            <input

                id="velocidadAteo"

                type="range"

                min="0.5"

                max="1.5"

                step="0.05"

                value="0.80"

            >

            <button

                id="probarAteo"

                type="button"

                class="probar-ateo"

            >

                🔊 Probar voz del Ateo

            </button>

        </article>

        <article class="tarjeta-voz voz-catolico">

            <h3>✝️ IA Católico</h3>

            <p>Voz serena estilo sacerdote</p>

            <label for="vozCatolico">

                Seleccionar voz

            </label>

            <select id="vozCatolico"></select>

            <label for="tonoCatolico">

                Tono:

                <span id="valorTonoCatolico">1.05</span>

            </label>

            <input

                id="tonoCatolico"

                type="range"

                min="0"

                max="2"

                step="0.05"

                value="1.05"

            >

            <label for="velocidadCatolico">

                Velocidad:

                <span id="valorVelocidadCatolico">1.00</span>

            </label>

            <input

                id="velocidadCatolico"

                type="range"

                min="0.5"

                max="1.5"

                step="0.05"

                value="1.00"

            >

            <button

                id="probarCatolico"

                type="button"

                class="probar-catolico"

            >

                🔊 Probar voz del Católico

            </button>

        </article>

    </div>

    <p id="avisoVoces" role="status">

        Cargando voces disponibles...

    </p>

    <div class="controles-audio">

        <button id="detenerAudio" type="button">

            ■ Detener audio

        </button>

        <button id="restablecerVoces" type="button">

            ↻ Restablecer voces

        </button>

    </div>

`;

formulario.after(panelVoces);

// ==========================================
// ESTILOS DEL NUEVO PANEL
// ==========================================

const estilosVoces = document.createElement("style");

estilosVoces.textContent = `

    .configuracion-voces {

        background: #101827;

        border: 1px solid #526781;

        border-radius: 12px;

        padding: 18px;

        margin-top: 25px;

    }

    .configuracion-voces h2 {

        color: #ffffff;

    }

    .descripcion-voces {

        color: #cbd5e1;

        font-size: 14px;

    }

    .voces-grid {

        display: grid;

        grid-template-columns: repeat(2, minmax(0, 1fr));

        gap: 16px;

    }

    .tarjeta-voz {

        min-width: 0;

        background: #1e293b;

        padding: 16px;

        border-radius: 10px;

    }

    .voz-ateo {

        border: 1px solid #ef4444;

    }

    .voz-catolico {

        border: 1px solid #eab308;

    }

    .voz-ateo h3 {

        color: #fca5a5;

    }

    .voz-catolico h3 {

        color: #fde68a;

    }

    .tarjeta-voz p {

        color: #e2e8f0;

        font-size: 14px;

    }

    .tarjeta-voz select {

        width: 100%;

        background: #0b1220;

        color: #ffffff;

    }

    .tarjeta-voz input[type="range"] {

        width: 100%;

        padding: 0;

        cursor: pointer;

    }

    .voz-ateo input[type="range"] {

        accent-color: #ef4444;

    }

    .voz-catolico input[type="range"] {

        accent-color: #eab308;

    }

    .probar-ateo {

        background: #991b1b;

        color: #ffffff;

        width: 100%;

        margin-top: 15px;

    }

    .probar-catolico {

        background: #166534;

        color: #ffffff;

        width: 100%;

        margin-top: 15px;

    }

    #avisoVoces {

        color: #cbd5e1;

        font-size: 14px;

        margin-top: 15px;

    }

    .controles-audio {

        display: flex;

        flex-wrap: wrap;

        gap: 10px;

    }

    #detenerAudio {

        background: #b91c1c;

        color: #ffffff;

    }

    #restablecerVoces {

        background: #475569;

        color: #ffffff;

    }

    @media (max-width: 650px) {

        .voces-grid {

            grid-template-columns: 1fr;

        }

        .controles-audio button {

            width: 100%;

        }

    }

`;

document.head.append(estilosVoces);

// ==========================================
// SELECTORES DE VOZ
// ==========================================

const selectorAteo = $("vozAteo");

const selectorCatolico = $("vozCatolico");

// ==========================================
// COMPROBAR DIFERENCIA ENTRE VOCES
// ==========================================

function comprobarVoces() {

    const aviso = $("avisoVoces");

    if (!admiteVoz) {

        aviso.textContent =
            "Este navegador no admite síntesis de voz.";

        return;

    }

    if (
        !selectorAteo.value ||
        !selectorCatolico.value
    ) {

        aviso.textContent =
            "Esperando voces disponibles del dispositivo.";

        return;

    }

    if (
        selectorAteo.value === selectorCatolico.value
    ) {

        aviso.textContent =
            "Ambos personajes utilizan la misma voz base. " +
            "Selecciona voces diferentes si están disponibles.";

        aviso.style.color = "#fde68a";

    } else {

        aviso.textContent =
            "Voces base diferentes seleccionadas correctamente.";

        aviso.style.color = "#86efac";

    }

}

// ==========================================
// CARGAR VOCES DISPONIBLES
// ==========================================

function cargarVoces() {

    if (!admiteVoz) return;

    vocesDisponibles = sintetizador.getVoices();

    const vocesEspanol = vocesDisponibles.filter(

        voz => /^es/i.test(voz.lang)

    );

    const opciones = vocesEspanol.length

        ? vocesEspanol

        : vocesDisponibles;

    const anteriorAteo = selectorAteo.value;

    const anteriorCatolico = selectorCatolico.value;

    selectorAteo.replaceChildren();

    selectorCatolico.replaceChildren();

    for (const voz of opciones) {

        const nombre = `${voz.name} (${voz.lang})`;

        selectorAteo.add(

            new Option(nombre, voz.voiceURI)

        );

        selectorCatolico.add(

            new Option(nombre, voz.voiceURI)

        );

    }

    const masculinas = opciones.filter(voz =>

        /jorge|pablo|diego|carlos|miguel|alvaro|álvaro|raul|raúl|andres|andrés|juan|male|masculin/i.test(
            voz.name
        )

        &&

        !/female|femenin/i.test(voz.name)

    );

    const preferidas = masculinas.length

        ? masculinas

        : opciones;

    const vozAteo = preferidas[0];

    const vozCatolico =

        preferidas.find(

            voz => voz.voiceURI !== vozAteo?.voiceURI

        )

        ||

        opciones.find(

            voz => voz.voiceURI !== vozAteo?.voiceURI

        )

        ||

        vozAteo;

    selectorAteo.value = opciones.some(

        voz => voz.voiceURI === anteriorAteo

    )

        ? anteriorAteo

        : vozAteo?.voiceURI || "";

    selectorCatolico.value = opciones.some(

        voz => voz.voiceURI === anteriorCatolico

    )

        ? anteriorCatolico

        : vozCatolico?.voiceURI || "";

    comprobarVoces();

}

// ==========================================
// SELECCIONAR VOZ SEGÚN EL PERSONAJE
// ==========================================

function seleccionarVoz(rol) {

    const identificador = rol === "Ateo"

        ? selectorAteo.value

        : selectorCatolico.value;

    return vocesDisponibles.find(

        voz => voz.voiceURI === identificador

    ) || null;

}

// ==========================================
// ACTUALIZAR TONO Y VELOCIDAD
// ==========================================

function actualizarConfiguracionVoces() {

    configuracionVoces.Ateo.tono =

        Number($("tonoAteo").value);

    configuracionVoces.Ateo.velocidad =

        Number($("velocidadAteo").value);

    configuracionVoces["Católico"].tono =

        Number($("tonoCatolico").value);

    configuracionVoces["Católico"].velocidad =

        Number($("velocidadCatolico").value);

    $("valorTonoAteo").textContent =

        configuracionVoces.Ateo.tono.toFixed(2);

    $("valorVelocidadAteo").textContent =

        configuracionVoces.Ateo.velocidad.toFixed(2);

    $("valorTonoCatolico").textContent =

        configuracionVoces["Católico"].tono.toFixed(2);

    $("valorVelocidadCatolico").textContent =

        configuracionVoces["Católico"].velocidad.toFixed(2);

}

[

    "tonoAteo",

    "velocidadAteo",

    "tonoCatolico",

    "velocidadCatolico"

].forEach(id => {

    $(id).addEventListener(

        "input",

        actualizarConfiguracionVoces

    );

});

selectorAteo.addEventListener(

    "change",

    comprobarVoces

);

selectorCatolico.addEventListener(

    "change",

    comprobarVoces

);

// ==========================================
// ACTUALIZAR BOTÓN PRINCIPAL DE VOZ
// ==========================================

function pintarVoz() {

    botonVoz.disabled = !admiteVoz;

    botonVoz.classList.toggle(

        "activo",

        vozActiva

    );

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
// CANCELAR AUDIO Y ANIMACIONES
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
// REPRODUCIR SIGUIENTE MENSAJE
// ==========================================

function reproducirSiguiente() {

    if (!vozActiva || !admiteVoz) return;

    if (reproduciendo || colaVoz.length === 0) return;

    const elemento = colaVoz.shift();

    const texto = elemento.texto;

    const rol = elemento.rol;

    const esPrueba = elemento.prueba || false;

    const generacion = generacionAudio;

    const configuracion =

        configuracionVoces[rol]

        ||

        configuracionVoces["Católico"];

    reproduciendo = true;

    let finalizado = false;

    function finalizar() {

        if (

            finalizado ||

            generacion !== generacionAudio

        ) {

            return;

        }

        finalizado = true;

        clearTimeout(temporizadorAudio);

        reproduciendo = false;

        mensajeActual = null;

        window.Arena?.detener();

        if (esPrueba && historial.length === 0) {

            window.Arena?.reiniciar();

        }

        setTimeout(() => {

            if (generacion === generacionAudio) {

                reproducirSiguiente();

            }

        }, 350);

    }

    try {

        const mensaje = new SpeechSynthesisUtterance(
            texto
        );

        mensajeActual = mensaje;

        const voz = seleccionarVoz(rol);

        if (voz) {

            mensaje.voice = voz;

        }

        mensaje.lang = voz?.lang || "es-CO";

        mensaje.pitch = configuracion.tono;

        mensaje.rate = configuracion.velocidad;

        mensaje.volume = configuracion.volumen;

        // Mostrar la intervención en el escenario.

        mensaje.onstart = () => {

            if (
                generacion !== generacionAudio
            ) return;

            window.Arena?.hablar(

                texto,

                rol

            );

        };

        // Finalizar animaciones al terminar de hablar.

        mensaje.onend = finalizar;

        // Evitar que un error de voz bloquee el debate.

        mensaje.onerror = evento => {

            if (
                generacion !== generacionAudio
            ) return;

            console.warn(

                "Error de voz:",

                evento.error

            );

            $("avisoVoces").textContent =

                "No se pudo reproducir una voz. " +

                "Prueba seleccionando otra.";

            window.Arena?.mostrar(

                texto,

                rol,

                false

            );

            finalizar();

        };

        // Protección ante bloqueos del motor de voz.

        temporizadorAudio = setTimeout(() => {

            if (
                generacion !== generacionAudio
            ) return;

            try {

                sintetizador.cancel();

            } catch (error) {

                console.warn(error);

            }

            finalizar();

        }, Math.max(

            30000,

            texto.length * 250

        ));

        sintetizador.resume();

        sintetizador.speak(mensaje);

    } catch (error) {

        console.warn(

            "Error de reproducción:",

            error

        );

        window.Arena?.mostrar(

            texto,

            rol,

            false

        );

        finalizar();

    }

}

// ==========================================
// AGREGAR MENSAJE A LA COLA DE AUDIO
// ==========================================

function hablar(texto, rol, prueba = false) {

    if (!vozActiva || !admiteVoz) return;

    if (typeof texto !== "string" || !texto.trim()) {

        return;

    }

    colaVoz.push({

        texto,

        rol,

        prueba

    });

    reproducirSiguiente();

}

// ==========================================
// ACTIVAR Y DESACTIVAR VOZ
// ==========================================

botonVoz.addEventListener("click", () => {

    if (!admiteVoz) return;

    vozActiva = !vozActiva;

    pintarVoz();

    if (vozActiva) {

        cargarVoces();

        if (!ocupado) {

            hablar(

                "Sistema de audio activado.",

                "Católico",

                true

            );

        }

    } else {

        cancelarVoz();

        restaurarEscenario();

    }

});

// ==========================================
// RESTAURAR MENSAJES DEL ESCENARIO
// ==========================================

function restaurarEscenario() {

    window.Arena?.reiniciar();

    for (const elemento of historial) {

        try {

            const mensaje = JSON.parse(elemento);

            window.Arena?.mostrar(

                mensaje.texto,

                mensaje.rol,

                false

            );

        } catch (error) {

            console.warn(error);

        }

    }

}

// ==========================================
// PROBAR VOCES INDIVIDUALES
// ==========================================

function probarVoz(rol, texto) {

    if (!admiteVoz || ocupado || enviando) return;

    cancelarVoz();

    vozActiva = true;

    pintarVoz();

    hablar(texto, rol, true);

}

$("probarAteo").addEventListener("click", () => {

    probarVoz(

        "Ateo",

        "No aceptaré afirmaciones sin evidencia. " +

        "¿Puedes demostrar que Dios existe?"

    );

});

$("probarCatolico").addEventListener("click", () => {

    probarVoz(

        "Católico",

        "La fe y la razón pueden complementarse. " +

        "¿Por qué limitar la verdad a la ciencia?"

    );

});

// ==========================================
// DETENER SOLAMENTE EL AUDIO
// ==========================================

$("detenerAudio").addEventListener("click", () => {

    vozActiva = false;

    cancelarVoz();

    pintarVoz();

    restaurarEscenario();

});

// ==========================================
// RESTABLECER CONFIGURACIÓN DE VOCES
// ==========================================

$("restablecerVoces").addEventListener("click", () => {

    if (ocupado || enviando) return;

    cancelarVoz();

    $("tonoAteo").value = 0.10;

    $("velocidadAteo").value = 0.80;

    $("tonoCatolico").value = 1.05;

    $("velocidadCatolico").value = 1.00;

    selectorAteo.value = "";

    selectorCatolico.value = "";

    actualizarConfiguracionVoces();

    cargarVoces();

    restaurarEscenario();

});

// ==========================================
// INICIALIZAR SISTEMA DE VOZ
// ==========================================

if (admiteVoz) {

    cargarVoces();

    sintetizador.addEventListener(

        "voiceschanged",

        cargarVoces

    );

} else {

    selectorAteo.disabled = true;

    selectorCatolico.disabled = true;

    $("avisoVoces").textContent =

        "El navegador no admite síntesis de voz.";

}

pintarVoz();

actualizarConfiguracionVoces();

// ==========================================
// COMUNICACIÓN HTTP CON EL SERVIDOR
// ==========================================

async function api(ruta, body) {

    const opciones = {

        method: body === undefined

            ? "GET"

            : "POST",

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

    let datos;

    try {

        datos = await respuesta.json();

    } catch {

        throw new Error(

            `Respuesta inválida del servidor: HTTP ${respuesta.status}`

        );

    }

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
// ACTUALIZAR TEXTO
// ==========================================

function texto(id, valor) {

    const elemento = $(id);

    if (elemento) {

        elemento.textContent = valor;

    }

}

// ==========================================
// CONTROL DE BOTONES
// ==========================================

function botones() {

    iniciar.disabled = ocupado || enviando;

    detener.disabled = !ocupado || enviando;

    $("probarAteo").disabled =

        ocupado || enviando || !admiteVoz;

    $("probarCatolico").disabled =

        ocupado || enviando || !admiteVoz;

    $("restablecerVoces").disabled =

        ocupado || enviando || !admiteVoz;

    $("detenerAudio").disabled = !admiteVoz;

}

// ==========================================
// MOSTRAR HISTORIAL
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

        const palabras = document.createElement("small");

        palabras.textContent =

            mensaje.texto.trim().split(/\s+/).length +

            " palabras";

        palabras.style.display = "block";

        palabras.style.color = "#cbd5e1";

        const repetir = document.createElement("button");

        repetir.type = "button";

        repetir.className = "repetir-voz";

        repetir.textContent = "🔊 Escuchar respuesta";

        repetir.disabled = !admiteVoz;

        repetir.addEventListener("click", () => {

            vozActiva = true;

            pintarVoz();

            cancelarVoz();

            hablar(

                mensaje.texto,

                mensaje.rol

            );

        });

        articulo.append(

            titulo,

            contenido,

            palabras,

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

    texto(

        "estado",

        datos.estado || "Servidor conectado"

    );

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

    // Reproducir solamente las intervenciones nuevas.

    for (let i = leidos; i < mensajes.length; i++) {

        const mensaje = mensajes[i];

        if (vozActiva && admiteVoz) {

            hablar(

                mensaje.texto,

                mensaje.rol

            );

        } else {

            window.Arena?.mostrar(

                mensaje.texto,

                mensaje.rol,

                true

            );

        }

    }

    if (

        !ocupado &&

        mensajes.length === 0 &&

        !reproduciendo

    ) {

        window.Arena?.reiniciar();

    }

    leidos = mensajes.length;

    historial = claves;

    botones();

}

// ==========================================
// CONSULTAR ESTADO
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

        texto(

            "error",

            error.message

        );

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

        texto(

            "error",

            "Debes escribir un tema."

        );

        return;

    }

    if (![2, 4, 6, 8, 10].includes(turnos)) {

        texto(

            "error",

            "Número de intervenciones inválido."

        );

        return;

    }

    if (vozActiva && admiteVoz) {

        sintetizador.resume();

    }

    void accion("iniciar", {

        tema,

        turnos

    });

});

// ==========================================
// EVENTO PARA DETENER DEBATE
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

// ==========================================
// LIMPIAR AUDIO AL CERRAR LA PÁGINA
// ==========================================

window.addEventListener("pagehide", () => {

    cancelarVoz();

});

// ==========================================
// INICIALIZAR APLICACIÓN
// ==========================================

botones();

void ciclo();