// ==========================================
// VARIABLES GENERALES
// ==========================================

const $ = id => document.getElementById(id);

const personajes = window.PERSONAJES;

let ateoSeleccionado = "demonio";
let catolicoSeleccionado = "angel";

let ocupado = false;
let enviando = false;
let conectado = false;

let idDebate = null;
let mensajesActuales = [];
let leidos = 0;
let firma = "";

let pendiente = Promise.resolve();

// ==========================================
// SISTEMA DE AUDIO
// ==========================================

const sintetizador = window.speechSynthesis;

const admiteVoz =
    !!sintetizador &&
    typeof window.SpeechSynthesisUtterance === "function";

let vozActiva = false;
let voces = [];
let colaAudio = [];
let reproduciendo = false;
let generacionAudio = 0;
let audioActual = null;
let temporizadorAudio = null;

let seleccionModificada = false;

// ==========================================
// CREAR TARJETAS DE PERSONAJES
// ==========================================

function crearTarjetas() {

    $("listaAteos").replaceChildren();
    $("listaCatolicos").replaceChildren();

    for (const [id, p] of Object.entries(personajes)) {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "personaje-card";

        boton.dataset.personaje = id;

        boton.innerHTML = `

            <div class="miniatura">
                ${Arena.dibujar(id)}
            </div>

            <div class="personaje-info">

                <strong>${p.nombre}</strong>

                <small>${p.descripcion}</small>

            </div>

        `;

        boton.addEventListener("click", () => {

            if (ocupado || enviando) return;

            cancelarAudio();

            if (p.rol === "Ateo") {

                ateoSeleccionado = id;

            } else {

                catolicoSeleccionado = id;

            }

            seleccionModificada = true;

            actualizarSeleccion(true);

        });

        const lista = p.rol === "Ateo"
            ? $("listaAteos")
            : $("listaCatolicos");

        lista.append(boton);

    }

}

// ==========================================
// ACTUALIZAR PERSONAJES SELECCIONADOS
// ==========================================

function actualizarSeleccion(restablecer = false) {

    const ateo = personajes[ateoSeleccionado];

    const catolico = personajes[catolicoSeleccionado];

    document.querySelectorAll(".personaje-card")
        .forEach(boton => {

            const seleccionado =
                boton.dataset.personaje === ateoSeleccionado ||
                boton.dataset.personaje === catolicoSeleccionado;

            boton.classList.toggle(
                "seleccionado",
                seleccionado
            );

            boton.setAttribute(
                "aria-pressed",
                String(seleccionado)
            );

        });

    $("nombreAteo").textContent = ateo.nombre;
    $("nombreCatolico").textContent = catolico.nombre;

    $("iconoAteo").textContent = ateo.icono;
    $("iconoCatolico").textContent = catolico.icono;

    $("tituloVozAteo").textContent =
        "🎙️ " + ateo.nombre;

    $("tituloVozCatolico").textContent =
        "🎙️ " + catolico.nombre;

    if (restablecer) {

        $("tonoAteo").value = ateo.tono;
        $("velocidadAteo").value = ateo.velocidad;

        $("tonoCatolico").value = catolico.tono;
        $("velocidadCatolico").value = catolico.velocidad;

    }

    actualizarValoresVoz();

    Arena.seleccionar(
        ateoSeleccionado,
        catolicoSeleccionado
    );

}

// ==========================================
// CARGAR VOCES DISPONIBLES
// ==========================================

function cargarVoces(restablecer = false) {

    if (!admiteVoz) {

        $("avisoVoces").textContent =
            "Este navegador no admite síntesis de voz.";

        return;

    }

    const disponibles = sintetizador.getVoices();

    const espanol = disponibles.filter(
        voz => /^es/i.test(voz.lang)
    );

    voces = espanol.length
        ? espanol
        : disponibles;

    const anteriorAteo = $("vozAteo").value;
    const anteriorCatolico = $("vozCatolico").value;

    $("vozAteo").replaceChildren();
    $("vozCatolico").replaceChildren();

    for (const voz of voces) {

        const nombre =
            `${voz.name} (${voz.lang})`;

        $("vozAteo").add(
            new Option(nombre, voz.voiceURI)
        );

        $("vozCatolico").add(
            new Option(nombre, voz.voiceURI)
        );

    }

    const masculinas = voces.filter(voz =>

        /jorge|diego|pablo|carlos|miguel|alvaro|álvaro|juan|raul|raúl|andres|andrés|male|masculin/i.test(
            voz.name
        ) &&

        !/female|femenin/i.test(voz.name)

    );

    const preferidas = masculinas.length
        ? masculinas
        : voces;

    const primera = preferidas[0];

    const segunda = preferidas.find(
        voz => voz.voiceURI !== primera?.voiceURI
    ) || voces.find(
        voz => voz.voiceURI !== primera?.voiceURI
    ) || primera;

    $("vozAteo").value =
        !restablecer &&
        voces.some(v => v.voiceURI === anteriorAteo)

            ? anteriorAteo

            : primera?.voiceURI || "";

    $("vozCatolico").value =
        !restablecer &&
        voces.some(v => v.voiceURI === anteriorCatolico)

            ? anteriorCatolico

            : segunda?.voiceURI || "";

    comprobarVoces();

}

// ==========================================
// COMPROBAR VOCES DIFERENTES
// ==========================================

function comprobarVoces() {

    const aviso = $("avisoVoces");

    if (!admiteVoz) return;

    if (!voces.length) {

        aviso.textContent =
            "Esperando las voces del dispositivo...";

        aviso.style.color = "#fde68a";

    } else if (
        $("vozAteo").value === $("vozCatolico").value
    ) {

        aviso.textContent =
            "Ambos personajes usan la misma voz base. " +
            "Selecciona voces diferentes si están disponibles.";

        aviso.style.color = "#fde68a";

    } else {

        aviso.textContent =
            "✓ Dos voces base diferentes configuradas.";

        aviso.style.color = "#86efac";

    }

}

// ==========================================
// ACTUALIZAR CONTROLES DE VOZ
// ==========================================

function actualizarValoresVoz() {

    for (const lado of ["Ateo", "Catolico"]) {

        $("valorTono" + lado).textContent =
            Number($("tono" + lado).value).toFixed(2);

        $("valorVelocidad" + lado).textContent =
            Number($("velocidad" + lado).value).toFixed(2);

    }

}

[
    "tonoAteo",
    "velocidadAteo",
    "tonoCatolico",
    "velocidadCatolico"
].forEach(id => {

    $(id).addEventListener(
        "input",
        actualizarValoresVoz
    );

});

$("vozAteo").addEventListener(
    "change",
    comprobarVoces
);

$("vozCatolico").addEventListener(
    "change",
    comprobarVoces
);

// ==========================================
// OBTENER CONFIGURACIÓN DE AUDIO
// ==========================================

function configuracionAudio(rol, personajeId) {

    const lado = rol === "Ateo"
        ? "Ateo"
        : "Catolico";

    const idActual = rol === "Ateo"
        ? ateoSeleccionado
        : catolicoSeleccionado;

    const p = personajes[personajeId];

    const coincide = personajeId === idActual || !p;

    return {

        voz: voces.find(
            v => v.voiceURI === $("voz" + lado).value
        ) || null,

        tono: coincide
            ? Number($("tono" + lado).value)
            : p.tono,

        velocidad: coincide
            ? Number($("velocidad" + lado).value)
            : p.velocidad

    };

}

// ==========================================
// BOTÓN PRINCIPAL DE VOZ
// ==========================================

function pintarBotonVoz() {

    $("botonVoz").disabled = !admiteVoz;

    $("botonVoz").classList.toggle(
        "activo",
        vozActiva
    );

    $("botonVoz").setAttribute(
        "aria-pressed",
        String(vozActiva)
    );

    $("botonVoz").textContent = !admiteVoz

        ? "Voz no disponible"

        : vozActiva

            ? "🔊 Desactivar voz"

            : "🔇 Activar voz";

}

// ==========================================
// CANCELAR AUDIO
// ==========================================

function cancelarAudio() {

    generacionAudio++;

    clearTimeout(temporizadorAudio);

    colaAudio = [];
    reproduciendo = false;
    audioActual = null;

    if (admiteVoz) {

        try {

            sintetizador.cancel();

        } catch (error) {

            console.warn(error);

        }

    }

    Arena.detener();

}

// ==========================================
// REPRODUCIR AUDIO EN ORDEN
// ==========================================

function reproducirSiguiente() {

    if (
        !admiteVoz ||
        !vozActiva ||
        reproduciendo ||
        colaAudio.length === 0
    ) return;

    const mensaje = colaAudio.shift();

    const generacion = generacionAudio;

    const config = configuracionAudio(
        mensaje.rol,
        mensaje.personaje
    );

    reproduciendo = true;

    let terminado = false;

    function finalizar() {

        if (
            terminado ||
            generacion !== generacionAudio
        ) return;

        terminado = true;

        clearTimeout(temporizadorAudio);

        reproduciendo = false;
        audioActual = null;

        Arena.detener();

        setTimeout(() => {

            if (generacion === generacionAudio) {

                reproducirSiguiente();

            }

        }, 350);

    }

    try {

        const audio = new SpeechSynthesisUtterance(
            mensaje.texto
        );

        audioActual = audio;

        if (config.voz) {

            audio.voice = config.voz;

        }

        audio.lang = config.voz?.lang || "es-CO";

        audio.pitch = config.tono;
        audio.rate = config.velocidad;
        audio.volume = 1;

        audio.onstart = () => {

            if (generacion !== generacionAudio) return;

            Arena.hablar(
                mensaje.texto,
                mensaje.rol
            );

        };

        audio.onend = finalizar;

        audio.onerror = evento => {

            if (generacion !== generacionAudio) return;

            console.warn("Error de voz:", evento.error);

            $("avisoVoces").textContent =
                "Error de reproducción. Prueba otra voz.";

            Arena.mostrar(
                mensaje.texto,
                mensaje.rol,
                false
            );

            finalizar();

        };

        temporizadorAudio = setTimeout(() => {

            if (generacion !== generacionAudio) return;

            sintetizador.cancel();

            finalizar();

        }, Math.max(
            30000,
            mensaje.texto.length * 250
        ));

        sintetizador.resume();

        sintetizador.speak(audio);

    } catch (error) {

        console.warn(error);

        Arena.mostrar(
            mensaje.texto,
            mensaje.rol,
            false
        );

        finalizar();

    }

}

// ==========================================
// AGREGAR AUDIO A LA COLA
// ==========================================

function hablar(mensaje) {

    if (!vozActiva || !admiteVoz) return;

    if (!mensaje.texto?.trim()) return;

    colaAudio.push(mensaje);

    reproducirSiguiente();

}

// ==========================================
// RESTAURAR NUBES DEL DEBATE
// ==========================================

function restaurarEscenario() {

    Arena.reiniciar();

    if (seleccionModificada) return;

    for (const mensaje of mensajesActuales) {

        Arena.mostrar(
            mensaje.texto,
            mensaje.rol,
            false
        );

    }

}

// ==========================================
// ACTIVAR VOZ
// ==========================================

$("botonVoz").addEventListener("click", () => {

    if (!admiteVoz) return;

    vozActiva = !vozActiva;

    pintarBotonVoz();

    if (vozActiva) {

        cargarVoces();

        sintetizador.resume();

        if (!ocupado) {

            hablar({

                personaje: catolicoSeleccionado,
                rol: "Católico",
                texto: "Sistema de audio activado."

            });

        }

    } else {

        cancelarAudio();

        restaurarEscenario();

    }

});

// ==========================================
// PROBAR VOCES
// ==========================================

function probarVoz(id) {

    if (
        !admiteVoz ||
        ocupado ||
        enviando
    ) return;

    cancelarAudio();

    vozActiva = true;

    pintarBotonVoz();

    const p = personajes[id];

    const frases = {

        demonio:
            "Cuestionaré tus creencias. ¿Puedes demostrar que son verdaderas?",

        hawking:
            "Las leyes de la naturaleza permiten explicar el universo.",

        angelCaido:
            "Si existe libertad, ¿por qué existe tanto sufrimiento?",

        samHarris:
            "La evidencia y la razón deben guiar nuestras creencias.",

        angel:
            "La fe y la razón pueden iluminar nuestra existencia.",

        juanPablo:
            "La dignidad humana merece una defensa profunda y racional.",

        benedicto:
            "La fe no debe separarse de la búsqueda de la verdad.",

        francisco:
            "La esperanza y la solidaridad transforman nuestra vida."

    };

    hablar({

        personaje: id,
        rol: p.rol,
        texto: frases[id]

    });

}

$("probarAteo").addEventListener("click", () => {

    probarVoz(ateoSeleccionado);

});

$("probarCatolico").addEventListener("click", () => {

    probarVoz(catolicoSeleccionado);

});

// ==========================================
// DETENER AUDIO
// ==========================================

$("detenerAudio").addEventListener("click", () => {

    vozActiva = false;

    cancelarAudio();

    pintarBotonVoz();

    restaurarEscenario();

});

// ==========================================
// RESTABLECER VOCES
// ==========================================

$("restablecerVoces").addEventListener("click", () => {

    if (ocupado || enviando) return;

    cancelarAudio();

    actualizarSeleccion(true);

    cargarVoces(true);

    restaurarEscenario();

});

// ==========================================
// COMUNICACIÓN CON EL SERVIDOR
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
            `Respuesta inválida: HTTP ${respuesta.status}`
        );

    }

    if (!respuesta.ok) {

        throw new Error(
            datos.error ||
            `Error HTTP ${respuesta.status}`
        );

    }

    return datos;

}

// ==========================================
// CONTROL DE BOTONES
// ==========================================

function botones() {

    $("iniciar").disabled =
        ocupado || enviando;

    $("detener").disabled =
        !ocupado || enviando;

    $("tema").disabled =
        ocupado || enviando;

    $("turnos").disabled =
        ocupado || enviando;

    $("probarAteo").disabled =
        ocupado || enviando || !admiteVoz;

    $("probarCatolico").disabled =
        ocupado || enviando || !admiteVoz;

    $("restablecerVoces").disabled =
        ocupado || enviando || !admiteVoz;

    $("detenerAudio").disabled = !admiteVoz;

    document.querySelectorAll(".personaje-card")
        .forEach(boton => {

            boton.disabled =
                ocupado || enviando;

        });

}

// ==========================================
// HISTORIAL DEL DEBATE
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

        const p = personajes[mensaje.personaje];

        titulo.textContent =
            (p?.icono || "") +
            " " +
            (mensaje.nombre || mensaje.rol);

        const contenido = document.createElement("p");

        contenido.textContent = mensaje.texto;

        const contador = document.createElement("small");

        contador.textContent =
            mensaje.texto.trim().split(/\s+/).length +
            " palabras";

        const repetir = document.createElement("button");

        repetir.type = "button";

        repetir.className = "repetir-voz";

        repetir.textContent = "🔊 Escuchar respuesta";

        repetir.disabled = !admiteVoz;

        repetir.addEventListener("click", () => {

            // No interrumpir la cola de un debate activo.

            if (ocupado) {

                $("error").textContent =
                    "Espera a que termine el debate para repetir respuestas.";

                return;

            }

            cancelarAudio();

            // Restaurar los personajes del debate histórico.

            if (seleccionModificada) {

                $("error").textContent =
                    "Vuelve a seleccionar los personajes originales " +
                    "para escuchar este historial en el escenario.";

                return;

            }

            vozActiva = true;

            pintarBotonVoz();

            hablar(mensaje);

        });

        articulo.append(
            titulo,
            contenido,
            contador,
            repetir
        );

        $("mensajes").append(articulo);

    }

}

// ==========================================
// ACTUALIZAR ESTADO
// ==========================================

function pintar(datos) {

    conectado = true;

    ocupado = !!datos.ejecutando;

    $("estado").textContent = datos.estado;

    $("cola").textContent = datos.posicionCola

        ? `Posición en cola: ${datos.posicionCola}`

        : "";

    $("solicitudes").textContent =
        `${datos.solicitudes}/${datos.maximo}`;

    $("consumo").textContent =
        `${datos.consumoDiario}/${datos.limiteDiario}`;

    $("tokens").textContent = datos.tokens;

    $("intervalo").textContent =
        datos.intervalo + " s";

    const nuevoDebate =
        datos.idDebate !== idDebate;

    if (nuevoDebate) {

        idDebate = datos.idDebate;

        cancelarAudio();

        leidos = 0;
        firma = "";
        seleccionModificada = false;

        if (
            personajes[datos.ateo] &&
            personajes[datos.catolico]
        ) {

            ateoSeleccionado = datos.ateo;

            catolicoSeleccionado = datos.catolico;

            actualizarSeleccion(true);

        }

        Arena.reiniciar();

    }

    const mensajes = Array.isArray(datos.mensajes)
        ? datos.mensajes
        : [];

    if (mensajes.length < leidos) {

        leidos = 0;

        cancelarAudio();

        Arena.reiniciar();

    }

    pintarMensajes(mensajes);

    for (let i = leidos; i < mensajes.length; i++) {

        const mensaje = mensajes[i];

        if (vozActiva && admiteVoz) {

            hablar(mensaje);

        } else {

            Arena.mostrar(
                mensaje.texto,
                mensaje.rol,
                true
            );

        }

    }

    leidos = mensajes.length;

    mensajesActuales = mensajes;

    botones();

}

// ==========================================
// CONSULTAR ESTADO DEL SERVIDOR
// ==========================================

async function actualizar() {

    try {

        pintar(await api("estado"));

    } catch (error) {

        conectado = false;

        $("estado").textContent =
            "Sin conexión: " + error.message;

        botones();

    }

}

// ==========================================
// INICIAR O DETENER DEBATE
// ==========================================

async function accion(ruta, body) {

    if (enviando) return;

    enviando = true;

    botones();

    $("error").textContent = "";

    try {

        await pendiente;

        if (!conectado) {

            pintar(await api("estado"));

        }

        await api(ruta, body);

        cancelarAudio();

        if (ruta === "iniciar") {

            leidos = 0;
            firma = "";
            mensajesActuales = [];

            $("mensajes").replaceChildren();

            Arena.reiniciar();

        }

        await actualizar();

        if (ruta === "detener") {

            cancelarAudio();

            restaurarEscenario();

        }

    } catch (error) {

        $("error").textContent = error.message;

    } finally {

        enviando = false;

        botones();

    }

}

// ==========================================
// EVENTO DE INICIO
// ==========================================

$("formulario").addEventListener("submit", evento => {

    evento.preventDefault();

    const tema = $("tema").value.trim();

    const turnos = Number($("turnos").value);

    if (!tema) {

        $("error").textContent =
            "Debes escribir un tema.";

        return;

    }

    if (![2, 4, 6, 8, 10].includes(turnos)) {

        $("error").textContent =
            "Número de intervenciones inválido.";

        return;

    }

    if (vozActiva && admiteVoz) {

        sintetizador.resume();

    }

    void accion("iniciar", {

        tema,
        turnos,

        ateo: ateoSeleccionado,

        catolico: catolicoSeleccionado

    });

});

// ==========================================
// EVENTO DE DETENCIÓN
// ==========================================

$("detener").addEventListener("click", () => {

    cancelarAudio();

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
// INICIALIZAR APLICACIÓN
// ==========================================

crearTarjetas();

actualizarSeleccion(true);

if (admiteVoz) {

    cargarVoces(true);

    sintetizador.addEventListener(
        "voiceschanged",
        () => cargarVoces()
    );

} else {

    $("vozAteo").disabled = true;
    $("vozCatolico").disabled = true;

    $("avisoVoces").textContent =
        "La síntesis de voz no está disponible.";

}

pintarBotonVoz();

botones();

window.addEventListener(
    "pagehide",
    cancelarAudio
);

void ciclo();