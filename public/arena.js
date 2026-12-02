(() => {

    const personajes = window.PERSONAJES;

    const escenario = document.getElementById(
        "arena-escenario"
    );

    const estado = document.getElementById(
        "arena-estado"
    );

    const enfrentamiento = document.getElementById(
        "arena-enfrentamiento"
    );

    let actores = {};

    let temporizador;

    // ======================================
    // CONSTRUIR PERSONAJE PIXELADO
    // ======================================

    function dibujar(id) {

        const p = personajes[id];

        if (!p) return "";

        let alas = "";
        let cabeza = "";
        let accesorios = "";
        let silla = "";
        let gafas = "";
        let piernas = "";

        // ==================================
        // DEMONIO
        // ==================================

        if (p.tipo === "demonio") {

            cabeza = `
                <path
                    d="M31 20H24V8H18V0H30V8H37V20Z
                       M73 20H80V8H86V0H74V8H67V20Z"
                    fill="#450a0a"
                />
            `;

            accesorios = `
                <rect x="45" y="69"
                    width="14" height="18"
                    fill="#ef4444"/>
            `;

        }

        // ==================================
        // ÁNGELES
        // ==================================

        if (
            p.tipo === "angel" ||
            p.tipo === "angelOscuro"
        ) {

            const colorAla = p.tipo === "angel"
                ? "#ffffff"
                : "#18181b";

            alas = `

                <g class="ala-izquierda">

                    <path
                        d="M30 62H18V48H8V35H0V83H8V96H18V105H30Z"
                        fill="${colorAla}"
                    />

                </g>

                <g class="ala-derecha">

                    <path
                        d="M74 62H86V48H96V35H104V83H96V96H86V105H74Z"
                        fill="${colorAla}"
                    />

                </g>

            `;

            cabeza = `

                <rect
                    x="32"
                    y="1"
                    width="42"
                    height="7"
                    fill="${p.tipo === "angel"
                        ? "#fbbf24"
                        : "#7e22ce"}"
                />

            `;

        }

        // ==================================
        // STEPHEN HAWKING
        // ==================================

        if (p.tipo === "cientifico") {

            silla = `

                <rect x="27" y="61"
                    width="52" height="63"
                    fill="#18181b"/>

                <rect x="18" y="105"
                    width="18" height="39"
                    fill="#27272a"/>

                <rect x="73" y="105"
                    width="18" height="39"
                    fill="#27272a"/>

                <rect x="31" y="119"
                    width="43" height="13"
                    fill="#52525b"/>

                <rect x="77" y="75"
                    width="18" height="24"
                    fill="#334155"/>

                <rect x="80" y="78"
                    width="12" height="15"
                    fill="#86efac"/>

            `;

        }

        // ==================================
        // GAFAS
        // ==================================

        if (
            id === "hawking" ||
            id === "francisco" ||
            id === "benedicto"
        ) {

            gafas = `

                <path
                    d="M32 33H49V44H32Z
                       M54 33H71V44H54Z
                       M49 37H54V39H49Z"
                    fill="none"
                    stroke="#27272a"
                    stroke-width="2"
                />

            `;

        }

        // ==================================
        // PAPAS
        // ==================================

        if (p.tipo === "papa") {

            cabeza = `

                <path
                    d="M38 14H65V7H59V3H44V7H38Z"
                    fill="#ffffff"
                />

            `;

            accesorios = `

                <path
                    d="M47 58H57V64H47Z"
                    fill="#334155"
                />

                <path
                    d="M50 75H54V94H50Z
                       M44 81H60V85H44Z"
                    fill="${id === "francisco"
                        ? "#71717a"
                        : "#d4a72c"}"
                />

                <rect
                    x="32" y="101"
                    width="40" height="25"
                    fill="#f8fafc"
                />

            `;

        }

        // ==================================
        // PIERNAS
        // ==================================

        if (p.tipo === "cientifico") {

            piernas = `

                <rect x="34" y="102"
                    width="36" height="14"
                    fill="#334155"/>

                <rect x="37" y="116"
                    width="13" height="17"
                    fill="#334155"/>

                <rect x="55" y="116"
                    width="13" height="17"
                    fill="#334155"/>

                <rect x="33" y="133"
                    width="18" height="6"
                    fill="#18181b"/>

                <rect x="54" y="133"
                    width="18" height="6"
                    fill="#18181b"/>

            `;

        } else {

            piernas = `

                <path
                    d="M32 105H49V137H32Z
                       M55 105H72V137H55Z"
                    fill="${p.tipo === "papa"
                        ? "#e5e7eb"
                        : "#293448"}"
                />

                <path
                    d="M27 137H49V145H27Z
                       M54 137H76V145H54Z"
                    fill="${id === "benedicto"
                        ? "#991b1b"
                        : "#18181b"}"
                />

            `;

        }

        // ==================================
        // MODELO SVG
        // ==================================

        return `

            <svg
                viewBox="-5 -5 114 160"
                shape-rendering="crispEdges"
                aria-hidden="true">

                <ellipse
                    cx="52"
                    cy="149"
                    rx="38"
                    ry="5"
                    fill="#000000"
                    opacity=".3"
                />

                ${alas}

                ${silla}

                <!-- CABEZA -->

                <path
                    d="M28 15H72V56H28Z"
                    fill="${p.piel}"
                />

                <path
                    d="M28 15L39 8H83L72 15Z"
                    fill="${p.pelo}"
                />

                <path
                    d="M72 15L83 8V47L72 56Z"
                    fill="${p.piel}"
                    style="filter:brightness(.75)"
                />

                <path
                    d="M28 15H72V24H37V31H28Z"
                    fill="${p.pelo}"
                />

                ${cabeza}

                <!-- OJOS -->

                <path
                    d="M34 34H47V42H34Z
                       M56 34H69V42H56Z"
                    fill="${p.tipo === "demonio"
                        ? "#fbbf24"
                        : "#ffffff"}"
                />

                <path
                    d="M40 34H47V42H40Z
                       M56 34H63V42H56Z"
                    fill="#18181b"
                />

                ${gafas}

                <!-- BOCA -->

                <rect
                    class="boca"
                    x="45"
                    y="48"
                    width="15"
                    height="3"
                    fill="#502b24"
                />

                <!-- CUERPO -->

                <path
                    d="M32 57H72V105H32Z"
                    fill="${p.ropa}"
                />

                <path
                    d="M72 57L82 51V99L72 105Z"
                    fill="${p.lado}"
                />

                <!-- BRAZO IZQUIERDO -->

                <g class="brazo-izquierdo">

                    <rect
                        x="15" y="59"
                        width="16" height="30"
                        fill="${p.ropa}"
                    />

                    <rect
                        x="15" y="89"
                        width="16" height="15"
                        fill="${p.piel}"
                    />

                </g>

                <!-- BRAZO DERECHO -->

                <g class="brazo-derecho">

                    <rect
                        x="83" y="55"
                        width="15" height="30"
                        fill="${p.lado}"
                    />

                    <rect
                        x="83" y="85"
                        width="15" height="15"
                        fill="${p.piel}"
                    />

                </g>

                ${piernas}

                ${accesorios}

            </svg>

        `;

    }

    // ======================================
    // CREAR ACTORES
    // ======================================

    function crearActor(id) {

        const p = personajes[id];

        const actor = document.createElement("div");

        actor.className = "arena-actor";

        actor.innerHTML = `

            <div class="arena-nube">

                <div class="arena-nube-texto">
                    Esperando intervención...
                </div>

            </div>

            ${dibujar(id)}

            <strong style="color:${p.color}">
                ${p.nombre}
            </strong>

            <span class="arena-indicador">
                En espera
            </span>

        `;

        escenario.append(actor);

        actores[p.rol] = actor;

    }

    // ======================================
    // CAMBIAR PERSONAJES DEL ESCENARIO
    // ======================================

    function seleccionar(ateo, catolico) {

        clearTimeout(temporizador);

        actores = {};

        escenario.replaceChildren();

        crearActor(ateo);
        crearActor(catolico);

        enfrentamiento.textContent =
            personajes[ateo].nombre +
            " VS " +
            personajes[catolico].nombre;

        estado.textContent =
            "Personajes listos para el enfrentamiento";

    }

    // ======================================
    // DETENER MOVIMIENTOS
    // ======================================

    function detener() {

        clearTimeout(temporizador);

        Object.values(actores).forEach(actor => {

            actor.classList.remove("arena-hablando");

            actor.querySelector(
                ".arena-indicador"
            ).textContent = "En espera";

        });

        estado.textContent =
            "Esperando siguiente intervención...";

    }

    // ======================================
    // ANIMAR PERSONAJE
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

        for (const [otroRol, otro] of Object.entries(actores)) {

            if (otroRol !== rol) {

                otro.querySelector(
                    ".arena-indicador"
                ).textContent = "Escuchando...";

            }

        }

        estado.textContent =
            actor.querySelector("strong").textContent.trim() +
            " está argumentando...";

    }

    // ======================================
    // MOSTRAR SIN AUDIO
    // ======================================

    function mostrar(texto, rol, animar = true) {

        const actor = actores[rol];

        if (!actor) return;

        actor.querySelector(
            ".arena-nube-texto"
        ).textContent = texto;

        if (animar) {

            hablar(texto, rol);

            temporizador = setTimeout(
                detener,
                Math.min(
                    15000,
                    Math.max(3000, texto.length * 65)
                )
            );

        }

    }

    // ======================================
    // REINICIAR
    // ======================================

    function reiniciar() {

        detener();

        Object.values(actores).forEach(actor => {

            actor.querySelector(
                ".arena-nube-texto"
            ).textContent = "Esperando intervención...";

        });

        estado.textContent =
            "Esperando el inicio del enfrentamiento";

    }

    // ======================================
    // EXPORTAR FUNCIONES
    // ======================================

    window.Arena = {

        dibujar,
        seleccionar,
        hablar,
        detener,
        mostrar,
        reiniciar

    };

})();