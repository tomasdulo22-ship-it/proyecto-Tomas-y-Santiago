(() => {

    // ======================================
    // ELEMENTOS DEL ESCENARIO
    // ======================================

    const escenario = document.getElementById(
        "arena-escenario"
    );

    const estado = document.getElementById(
        "arena-estado"
    );

    if (!escenario || !estado) return;

    const actores = {};

    let temporizador;

    // ======================================
    // CONFIGURACIÓN DE LOS PERSONAJES
    // ======================================

    const personajes = [

        {
            rol: "Ateo",
            clase: "arena-ateo",
            ropa: "#3985b5",
            lado: "#215577",
            pelo: "#392b29",
            piel: "#d6a47d"
        },

        {
            rol: "Católico",
            clase: "arena-catolico",
            ropa: "#34343c",
            lado: "#191a20",
            pelo: "#60432e",
            piel: "#e2b28a"
        }

    ];

    // ======================================
    // CREAR PERSONAJES PIXELADOS
    // ======================================

    function crearPersonaje(personaje) {

        const {

            rol,

            clase,

            ropa,

            lado,

            pelo,

            piel

        } = personaje;

        const elemento = document.createElement("div");

        elemento.className = `arena-actor ${clase}`;

        const gafas = rol === "Ateo"

            ? `
                <path
                    d="M29 25H46V36H29Z
                       M49 25H66V36H49Z
                       M46 29H49V31H46Z"
                    fill="none"
                    stroke="#182332"
                    stroke-width="2"
                />
            `

            : "";

        const accesorios = rol === "Católico"

            ? `
                <path
                    d="M43 50H54V57H43Z"
                    fill="#ffffff"
                />

                <path
                    d="M47 63H51V82H47Z
                       M41 69H57V73H41Z"
                    fill="#e8c36d"
                />
            `

            : "";

        elemento.innerHTML = `

            <div class="arena-nube">

                <div class="arena-nube-texto">

                    Esperando intervención...

                </div>

            </div>

            <svg
                viewBox="0 0 100 140"
                shape-rendering="crispEdges"
                aria-hidden="true">

                <!-- SOMBRA -->

                <ellipse
                    cx="50"
                    cy="135"
                    rx="35"
                    ry="5"
                    fill="#000000"
                    opacity=".3"
                />

                <!-- CABEZA -->

                <path
                    d="M25 7H66V49H25Z"
                    fill="${piel}"
                />

                <!-- PARTE SUPERIOR -->

                <path
                    d="M25 7L36 0H77L66 7Z"
                    fill="${pelo}"
                />

                <!-- LATERAL DE LA CABEZA -->

                <path
                    d="M66 7L77 0V39L66 49Z"
                    fill="#a77755"
                />

                <!-- CABELLO -->

                <path
                    d="M25 7H66V17H34V27H25Z"
                    fill="${pelo}"
                />

                <!-- OJOS -->

                <path
                    d="M32 27H44V34H32Z
                       M51 27H63V34H51Z"
                    fill="#ffffff"
                />

                <!-- PUPILAS -->

                <path
                    d="M38 27H44V34H38Z
                       M51 27H57V34H51Z"
                    fill="#263344"
                />

                ${gafas}

                <!-- BOCA ANIMADA -->

                <rect
                    class="arena-boca"
                    x="43"
                    y="40"
                    width="13"
                    height="3"
                    fill="#744333"
                />

                <!-- CUERPO -->

                <path
                    d="M30 50H66V95H30Z"
                    fill="${ropa}"
                />

                <path
                    d="M66 50L76 44V89L66 95Z"
                    fill="${lado}"
                />

                ${accesorios}

                <!-- BRAZO IZQUIERDO -->

                <g class="arena-brazo-izquierdo">

                    <path
                        d="M13 52H29V82H13Z"
                        fill="${ropa}"
                    />

                    <path
                        d="M13 82H29V96H13Z"
                        fill="${piel}"
                    />

                </g>

                <!-- BRAZO DERECHO -->

                <g class="arena-brazo-derecho">

                    <path
                        d="M77 48H90V78H77Z"
                        fill="${lado}"
                    />

                    <path
                        d="M77 78H90V91H77Z"
                        fill="${piel}"
                    />

                </g>

                <!-- PIERNAS -->

                <path
                    d="M30 95H47V126H30Z
                       M50 95H66V126H50Z"
                    fill="#293448"
                />

                <!-- ZAPATOS -->

                <path
                    d="M26 126H47V134H26Z
                       M48 126H66V134H48Z"
                    fill="#131923"
                />

            </svg>

            <strong>IA ${rol}</strong>

            <span class="arena-indicador">

                En espera

            </span>

        `;

        escenario.append(elemento);

        actores[rol] = elemento;

    }

    // ======================================
    // GENERAR LOS DOS PERSONAJES
    // ======================================

    personajes.forEach(crearPersonaje);

    // ======================================
    // DETENER ANIMACIONES
    // ======================================

    function detener() {

        clearTimeout(temporizador);

        Object.values(actores).forEach(actor => {

            actor.classList.remove("arena-hablando");

            actor.querySelector(

                ".arena-indicador"

            ).textContent = "En espera";

        });

        estado.textContent = "Esperando siguiente intervención...";

    }

    // ======================================
    // ANIMAR PERSONAJE QUE ESTÁ HABLANDO
    // ======================================

    function hablar(texto, rol) {

        detener();

        const actor = actores[rol];

        if (!actor) return;

        actor.querySelector(

            ".arena-nube-texto"

        ).textContent = texto;

        actor.classList.add("arena-hablando");

        actor.querySelector(

            ".arena-indicador"

        ).textContent = "Hablando...";

        Object.entries(actores).forEach(

            ([nombre, otroActor]) => {

                if (nombre !== rol) {

                    otroActor.querySelector(

                        ".arena-indicador"

                    ).textContent = "Escuchando...";

                }

            }

        );

        estado.textContent = `IA ${rol} argumentando...`;

    }

    // ======================================
    // MOSTRAR MENSAJES SIN AUDIO
    // ======================================

    function mostrar(texto, rol, animar = true) {

        const actor = actores[rol];

        if (!actor) return;

        actor.querySelector(

            ".arena-nube-texto"

        ).textContent = texto;

        if (animar) {

            hablar(texto, rol);

            const duracion = Math.min(

                18000,

                Math.max(3000, texto.length * 65)

            );

            temporizador = setTimeout(

                detener,

                duracion

            );

        }

    }

    // ======================================
    // REINICIAR ESCENARIO
    // ======================================

    function reiniciar() {

        detener();

        Object.values(actores).forEach(actor => {

            actor.querySelector(

                ".arena-nube-texto"

            ).textContent = "Esperando intervención...";

        });

        estado.textContent = "Esperando el inicio del debate...";

    }

    // ======================================
    // CONECTAR ESCENARIO CON SCRIPT.JS
    // ======================================

    window.Arena = {

        hablar,

        detener,

        mostrar,

        reiniciar

    };

})();