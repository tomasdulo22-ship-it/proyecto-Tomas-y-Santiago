const $ = id => document.getElementById(id);

let ocupado = false;
let conectado = false;
let anterior = "";
let enviando = false;

// ==========================================
// CONFIGURACIÓN DE VOZ
// ==========================================

let vozActivada = false;
let voces = [];
let mensajesLeidos = 0;
let historialVoz = [];

const admiteVoz = "speechSynthesis" in window;

function cargarVoces() {
    if (admiteVoz) {
        voces = window.speechSynthesis.getVoices();
    }
}

if (admiteVoz) {
    cargarVoces();

    window.speechSynthesis.onvoiceschanged = cargarVoces;
}

// ==========================================
// REPRODUCIR RESPUESTAS DE LAS IAS
// ==========================================

function hablar(texto, rol) {

    if (!vozActivada || !admiteVoz) return;

    const mensaje = new SpeechSynthesisUtterance(texto);

    const vocesEspanol = voces.filter(
        voz => voz.lang.toLowerCase().startsWith("es")
    );

    mensaje.lang = "es-CO";
    mensaje.volume = 1;

    if (rol === "Ateo") {

        mensaje.voice = vocesEspanol[0] || null;
        mensaje.rate = 1.05;
        mensaje.pitch = 0.85;

    } else {

        mensaje.voice =
            vocesEspanol[1] || vocesEspanol[0] || null;

        mensaje.rate = 0.95;
        mensaje.pitch = 1.15;

    }

    // El navegador organiza las voces en una cola.
    window.speechSynthesis.speak(mensaje);
}

// ==========================================
// BOTÓN PARA ACTIVAR Y DESACTIVAR LA VOZ
// ==========================================

const botonVoz = document.createElement("button");

botonVoz.type = "button";
botonVoz.textContent = "🔇 Activar voz";
botonVoz.style.margin = "10px";
botonVoz.disabled = !admiteVoz;

if (!admiteVoz) {
    botonVoz.textContent = "Voz no disponible";
}

$("detener").insertAdjacentElement("afterend", botonVoz);

botonVoz.addEventListener("click", () => {

    if (!admiteVoz) return;

    vozActivada = !vozActivada;

    if (vozActivada) {

        botonVoz.textContent = "🔊 Desactivar voz";

        cargarVoces();

        hablar("Audio del debate activado.", "Católico");

    } else {

        botonVoz.textContent = "🔇 Activar voz";

        window.speechSynthesis.cancel();

    }

});

// ==========================================
// COMUNICACIÓN HTTP CON EL SERVIDOR
// ==========================================

async function api(ruta, body) {

    const r = await fetch("/api/" + ruta, {

        method: body === undefined ? "GET" : "POST",

        credentials: "same-origin",

        cache: "no-store",

        ...(body === undefined ? {} : {

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(body)

        })

    });

    const d = await r.json();

    if (!r.ok) {

        throw Error(d.error || `HTTP ${r.status}`);

    }

    return d;
}

// ==========================================
// CONTROL DE BOTONES
// ==========================================

function botones() {

    $("iniciar").disabled =
        !conectado || ocupado || enviando;

    $("detener").disabled =
        !conectado || !ocupado || enviando;

}

// ==========================================
// ACTUALIZAR INTERFAZ DEL DEBATE
// ==========================================

function pintar(d) {

    conectado = true;

    ocupado = d.ejecutando;

    $("estado").textContent = d.estado;

    $("cola").textContent = d.posicionCola
        ? `Posición en cola: ${d.posicionCola}`
        : "";

    $("solicitudes").textContent =
        `${d.solicitudes}/${d.maximo}`;

    $("consumo").textContent =
        `${d.consumoDiario}/${d.limiteDiario}`;

    $("tokens").textContent = d.tokens;

    $("intervalo").textContent =
        d.intervalo + " s";

    // Detectar si comenzó una conversación nueva.

    const historialCambiado = historialVoz.some(
        (mensaje, i) =>
            !d.mensajes[i] ||
            mensaje !== JSON.stringify(d.mensajes[i])
    );

    if (historialCambiado) {

        mensajesLeidos = 0;

        if (admiteVoz) {
            window.speechSynthesis.cancel();
        }

    }

    const firma = JSON.stringify(d.mensajes);

    if (firma !== anterior) {

        anterior = firma;

        $("mensajes").replaceChildren();

        for (const m of d.mensajes) {

            const a = document.createElement("article");

            a.className = m.rol === "Ateo"
                ? "ateo mensaje"
                : "catolico mensaje";

            const h = document.createElement("h3");

            h.textContent = "IA " + m.rol;

            const p = document.createElement("p");

            p.textContent = m.texto;

            // Botón para repetir cada intervención.

            const repetir = document.createElement("button");

            repetir.type = "button";

            repetir.textContent = "🔊 Escuchar respuesta";

            repetir.style.marginTop = "10px";

            repetir.disabled = !admiteVoz;

            repetir.addEventListener("click", () => {

                if (!admiteVoz) return;

                vozActivada = true;

                botonVoz.textContent = "🔊 Desactivar voz";

                window.speechSynthesis.cancel();

                hablar(m.texto, m.rol);

            });

            a.append(h, p, repetir);

            $("mensajes").append(a);

        }

    }

    // Leer únicamente las respuestas nuevas.
    // Evita repetirlas cada dos segundos.

    for (
        let i = mensajesLeidos;
        i < d.mensajes.length;
        i++
    ) {

        const mensaje = d.mensajes[i];

        hablar(mensaje.texto, mensaje.rol);

    }

    mensajesLeidos = d.mensajes.length;

    historialVoz = d.mensajes.map(
        mensaje => JSON.stringify(mensaje)
    );

    botones();

}

// ==========================================
// CONSULTAR ESTADO DEL SERVIDOR
// ==========================================

async function actualizar() {

    try {

        pintar(await api("estado"));

    } catch (e) {

        conectado = false;

        $("estado").textContent =
            "Sin conexión: " + e.message;

        botones();

    }

}

// ==========================================
// INICIAR Y DETENER EL DEBATE
// ==========================================

async function accion(ruta, body) {

    if (enviando) return;

    enviando = true;

    botones();

    $("error").textContent = "";

    try {

        await api(ruta, body);

        if (ruta === "iniciar") {

            mensajesLeidos = 0;
            historialVoz = [];

            if (admiteVoz) {
                window.speechSynthesis.cancel();
            }

        }

        if (ruta === "detener" && admiteVoz) {

            window.speechSynthesis.cancel();

        }

        await actualizar();

    } catch (e) {

        $("error").textContent = e.message;

    } finally {

        enviando = false;

        botones();

    }

}

// ==========================================
// EVENTOS DEL FORMULARIO
// ==========================================

$("formulario").addEventListener("submit", e => {

    e.preventDefault();

    void accion("iniciar", {

        tema: $("tema").value,

        turnos: Number($("turnos").value)

    });

});

$("detener").addEventListener("click", () => {

    void accion("detener", {});

});

// ==========================================
// ACTUALIZACIÓN AUTOMÁTICA CADA 2 SEGUNDOS
// ==========================================

async function ciclo() {

    if (!enviando) {

        await actualizar();

    }

    setTimeout(ciclo, 2000);

}

void ciclo();