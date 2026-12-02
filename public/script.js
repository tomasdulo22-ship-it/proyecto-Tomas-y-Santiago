const btnIniciar = document.getElementById("iniciar");
const btnDetener = document.getElementById("detener");

const tema = document.getElementById("tema");
const turnos = document.getElementById("turnos");

const mensajes = document.getElementById("mensajes");
const estado = document.getElementById("estado");

async function peticion(url, opciones) {

    const respuesta = await fetch(url, opciones);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || "Error HTTP");
    }

    return datos;
}

// Iniciar debate
btnIniciar.addEventListener("click", async () => {

    btnIniciar.disabled = true;

    try {

        await peticion("/api/iniciar", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                tema: tema.value,
                turnos: Number(turnos.value)
            })
        });

        mensajes.replaceChildren();

        await actualizarEstado();

    } catch (error) {

        estado.textContent = error.message;
        btnIniciar.disabled = false;
        alert(error.message);
    }
});

// Detener debate
btnDetener.addEventListener("click", async () => {

    btnDetener.disabled = true;

    try {

        await peticion("/api/detener", {
            method: "POST"
        });

        await actualizarEstado();

    } catch (error) {
        estado.textContent = error.message;
    }
});

let firmaAnterior = "";
let consultando = false;

// Consultar el estado del servidor
async function actualizarEstado() {

    if (consultando) return;

    consultando = true;

    try {

        const datos = await peticion("/api/estado", {
            cache: "no-store"
        });

        estado.textContent = datos.estado;

        document.getElementById("solicitudes").textContent =
            `${datos.solicitudes}/${datos.maximo}`;

        document.getElementById("consumo").textContent =
            `${datos.consumoDiario}/${datos.limiteDiario}`;

        document.getElementById("tokens").textContent =
            datos.tokens;

        document.getElementById("intervalo").textContent =
            `${datos.intervalo} s`;

        btnIniciar.disabled = datos.ejecutando;
        btnDetener.disabled = !datos.activo;

        tema.disabled = datos.ejecutando;
        turnos.disabled = datos.ejecutando;

        const firma = JSON.stringify(datos.mensajes);

        if (firma !== firmaAnterior) {

            firmaAnterior = firma;

            mensajes.replaceChildren();

            datos.mensajes.forEach(mensaje => {

                const div = document.createElement("div");

                div.className =
                    mensaje.rol === "Ateo"
                    ? "mensaje mensaje-ateo"
                    : "mensaje mensaje-catolico";

                const nombre = document.createElement("strong");
                nombre.textContent = `IA ${mensaje.rol}`;

                const texto = document.createElement("p");
                texto.textContent = mensaje.texto;

                div.append(nombre, texto);
                mensajes.appendChild(div);
            });

            mensajes.scrollTop = mensajes.scrollHeight;
        }

    } catch (error) {

        estado.textContent = "Error de conexión con el servidor";

    } finally {

        consultando = false;
    }
}

// Consultamos el servidor local cada 2 segundos.
// Esto NO consume solicitudes de Gemini.
setInterval(actualizarEstado, 2000);

actualizarEstado();