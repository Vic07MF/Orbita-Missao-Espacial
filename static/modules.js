
/* ==================================================
   ÓRBITA — MÓDULOS INTERATIVOS
================================================== */

window.Modules = (() => {

    "use strict";

    const $ = id => document.getElementById(id);

    let currentState = null;


    /* ==============================================
       INICIALIZAÇÃO
    ============================================== */

    function init() {

        if ($("module-interactive")) {
            return;
        }

        $("reads").insertAdjacentHTML("afterend", `

            <section
                id="module-interactive"
                class="module-interactive"
                hidden
            ></section>

        `);

    }


    function format(value) {

        return Number(value).toLocaleString("pt-BR", {
            maximumFractionDigits: 2
        });

    }


    /* ==============================================
       FASE 1 — REATOR
    ============================================== */

    function renderReactor(d, solved) {

        const completed = d.points.length;
        const total = d.xs.length;

        return `

            <small>PAINEL DE CALIBRAÇÃO</small>

            <h3>Reconstrução da função</h3>

            <div class="reactor-nodes">

                ${d.xs.map((x, index) => `

                    <div class="reactor-node ${
                        index < completed ? "calibrated" : ""
                    } ${
                        index === completed ? "current" : ""
                    }">

                        <div class="reactor-light"></div>

                        <strong>x = ${format(x)}</strong>

                        <span>

                            ${
                                index < completed
                                    ? "Calibrado"
                                    : index === completed
                                        ? "Em operação"
                                        : "Pendente"
                            }

                        </span>

                    </div>

                `).join("")}

            </div>

            <div class="module-progress">

                <div style="width: ${
                    completed / total * 100
                }%"></div>

            </div>

            <p>
                ${completed} de ${total} pontos calibrados.
            </p>

            <table class="module-table">

                <thead>
                    <tr>
                        <th>Entrada (x)</th>
                        <th>Saída f(x)</th>
                        <th>Situação</th>
                    </tr>
                </thead>

                <tbody>

                    ${d.xs.map((x, index) => `

                        <tr>

                            <td>${format(x)}</td>

                            <td>
                                ${
                                    index < completed
                                        ? format(d.points[index][1])
                                        : "?"
                                }
                            </td>

                            <td>
                                ${
                                    index < completed
                                        ? "Confirmado"
                                        : "Aguardando"
                                }
                            </td>

                        </tr>

                    `).join("")}

                </tbody>

            </table>

            <p class="module-note">

                ${
                    solved
                        ? "Todos os pontos foram encontrados. Observe a reta formada no gráfico."
                        : "Cada resposta correta registra um novo par ordenado no plano cartesiano."
                }

            </p>

        `;

    }


    /* ==============================================
       FASE 2 — OXIGÊNIO
    ============================================== */

    function renderOxygen(d) {

        return `

            <small>SIMULADOR DE CONSUMO</small>

            <h3>Monitoramento de oxigênio</h3>

            <div class="oxygen-monitor">

                <div class="module-tank">

                    <div id="module-oxygen-fill"></div>

                    <strong id="module-oxygen-percent">
                        100%
                    </strong>

                </div>

                <div class="module-readings">

                    <div>
                        <small>VOLUME INICIAL</small>
                        <strong>${format(d.b)} L</strong>
                    </div>

                    <div>
                        <small>TAXA DE CONSUMO</small>
                        <strong>${format(-d.a)} L/min</strong>
                    </div>

                    <div>
                        <small>VOLUME SIMULADO</small>
                        <strong id="module-oxygen-volume">
                            ${format(d.b)} L
                        </strong>
                    </div>

                </div>

            </div>

            <label class="module-slider-label">

                Tempo simulado

                <strong id="module-oxygen-time">0 min</strong>

            </label>

            <input
                id="module-oxygen-slider"
                type="range"
                min="0"
                max="${Math.max(1, Math.ceil(-d.b / d.a * 1.3))}"
                step="1"
                value="0"
                aria-label="Tempo simulado em minutos"
            >

            <div id="module-oxygen-calculation"
                 class="module-calculation">
            </div>

            <p id="module-oxygen-status"
               class="module-note">
            </p>

            <p class="module-note">

                Explore como o volume diminui com o tempo.
                Depois, utilize a função para determinar
                matematicamente quando o tanque ficará vazio.

            </p>

        `;

    }


    function updateOxygen() {

        const d = currentState.data;

        const t = Number(
            $("module-oxygen-slider").value
        );

        const mathematicalVolume = d.a * t + d.b;

        const physicalVolume = Math.max(
            0,
            mathematicalVolume
        );

        const percent =
            physicalVolume / d.b * 100;

        $("module-oxygen-fill").style.height =
            `${percent}%`;

        $("module-oxygen-fill").style.background =
            percent <= 20
                ? "#f18a9d"
                : percent <= 50
                    ? "#ffc568"
                    : "#7ee6d5";

        $("module-oxygen-percent").textContent =
            `${format(percent)}%`;

        $("module-oxygen-time").textContent =
            `${format(t)} min`;

        $("module-oxygen-volume").textContent =
            `${format(physicalVolume)} L`;

        $("module-oxygen-calculation").textContent =
            `V(${t}) = (${d.a}) · ${t} + ${d.b}` +
            ` = ${format(mathematicalVolume)} L`;

        $("module-oxygen-status").textContent =
            mathematicalVolume < 0

                ? "O modelo matemático retorna um valor negativo, " +
                  "mas fisicamente o tanque permanece vazio."

                : mathematicalVolume === 0

                    ? "Volume igual a zero. O tanque está vazio."

                    : "O tanque ainda possui oxigênio.";

    }


    /* ==============================================
       FASE 3 — CAIXA-PRETA
    ============================================== */

    function renderBlackBoxGuide(d) {

        const zero = d.points.find(
            point => point[0] === 0
        );

        const one = d.points.find(
            point => point[0] === 1
        );

        let step;
        let message;
        let content = "";

        if (!zero) {

            step = 1;

            message =
                "Precisamos descobrir a regra secreta da máquina. " +
                "Comece digitando 0 no campo Entrada x " +
                "e clique em Injetar.";

            content = `
                <div class="module-calculation">
                    Entrada: 0 → Máquina → ?
                </div>

                <p>
                    Quando a entrada é zero, conseguimos
                    descobrir o valor inicial da função.
                </p>
            `;

        } else if (!one) {

            step = 2;

            message =
                "Muito bem! Descobrimos o valor inicial. " +
                "Agora digite 1 no campo Entrada x " +
                "e clique em Injetar.";

            content = `
                <div class="module-calculation">
                    f(0) = ${format(zero[1])}
                </div>

                <p>
                    Esse é o coeficiente linear,
                    representado pela letra b.
                </p>

                <p>
                    Agora precisamos descobrir quanto
                    a saída muda quando aumentamos
                    a entrada em uma unidade.
                </p>
            `;

        } else {

            step = 3;

            content = `

                <h4>Descoberta 1 — Valor inicial</h4>

                <p>
                    Quando enviamos o número 0,
                    a máquina devolveu ${format(zero[1])}.
                </p>

                <div class="module-calculation">
                    b = ${format(zero[1])}
                </div>

                <h4>Descoberta 2 — Taxa de variação</h4>

                <p>
                    Quando a entrada passou de 0 para 1,
                    a saída passou de ${format(zero[1])}
                    para ${format(one[1])}.
                </p>

                <p>
                    Para descobrir quanto a saída mudou,
                    subtraia a saída inicial da saída final.
                </p>

                <div class="module-calculation">

                    a = saída final − saída inicial

                    <br>

                    a = (${format(one[1])})
                        − (${format(zero[1])})

                </div>

                <details class="education-concept">

                    <summary>
                        Preciso de ajuda com a subtração
                    </summary>

                    <p>
                        Se a saída aumentou, a variação
                        será positiva. Se diminuiu,
                        a variação será negativa.
                    </p>

                    <p>
                        Calcule a diferença entre os dois
                        valores apresentados.
                    </p>

                </details>

                <h4>Descoberta 3 — Regra da máquina</h4>

                <p>
                    Agora preencha os campos abaixo:
                </p>

                <div class="guide-fields">

                    <div>
                        <strong>Coeficiente a</strong>
                        <p>Quanto a saída mudou?</p>
                    </div>

                    <div>
                        <strong>Coeficiente b</strong>
                        <p>Qual foi a saída para x = 0?</p>
                    </div>

                </div>

            `;

            message =
                "Temos as informações necessárias! " +
                "Vamos utilizar as duas medições " +
                "para descobrir os coeficientes.";

        }

        return `

            <section class="blackbox-guide">

                <small>INVESTIGAÇÃO GUIADA — ETAPA ${step}/3</small>

                <div class="module-progress">
                    <div style="width: ${step / 3 * 100}%"></div>
                </div>

                <div class="guide-orbi">

                    <strong>ORBI</strong>

                    <p>${message}</p>

                </div>

                ${content}

            </section>

        `;

    }

    function renderBlackBox(d) {

        const uniqueInputs = new Set(
            d.points.map(point => point[0])
        ).size;

        return `

            <small>LABORATÓRIO DE MEDIÇÕES</small>

            <h3>Descubra o funcionamento da caixa-preta</h3>

            <div class="blackbox-machine">

                <div class="machine-terminal">

                    <small>ENTRADA</small>

                    <strong>
                        ${
                            d.points.length
                                ? format(d.points.at(-1)[0])
                                : "x"
                        }
                    </strong>

                </div>

                <span class="module-arrow">→</span>

                <div class="machine-core">

                    <small>CAIXA-PRETA</small>

                    <strong>f(x) = ?</strong>

                </div>

                <span class="module-arrow">→</span>

                <div class="machine-terminal">

                    <small>SAÍDA</small>

                    <strong>
                        ${
                            d.points.length
                                ? format(d.points.at(-1)[1])
                                : "?"
                        }
                    </strong>

                </div>

            </div>

            <table class="module-table">

                <thead>

                    <tr>
                        <th>Medição</th>
                        <th>Entrada (x)</th>
                        <th>Saída f(x)</th>
                    </tr>

                </thead>

                <tbody>

                    ${
                        d.points.length

                            ? d.points.map(([x, y], index) => `

                                <tr>
                                    <td>${index + 1}</td>
                                    <td>${format(x)}</td>
                                    <td>${format(y)}</td>
                                </tr>

                            `).join("")

                            : `
                                <tr>
                                    <td colspan="3">
                                        Nenhuma medição realizada.
                                    </td>
                                </tr>
                            `
                    }

                </tbody>

            </table>

            <p class="module-note">

                ${
                    uniqueInputs < 2

                        ? "Realize pelo menos duas medições com entradas diferentes."

                        : "Já existem dados suficientes para reconstruir a função."
                }

            </p>

            ${renderBlackBoxGuide(d)}

            <details class="education-concept">

                <summary>
                    Como resolver utilizando quaisquer dois pontos?
                </summary>

                <p>
                    Quando as entradas não são 0 e 1,
                    precisamos dividir a variação da saída
                    pela variação da entrada.
                </p>

                <div class="module-calculation">

                    a = (y₂ − y₁) / (x₂ − x₁)

                    <br>

                    b = y − ax

                </div>

                <p>
                    x₁ e y₁ representam a primeira medição.
                    x₂ e y₂ representam a segunda medição.
                </p>

            </details>

        `;

    }


    /* ==============================================
       FASE 4 — INTERCEPTAÇÃO
    ============================================== */

    function renderIntercept(d, solved) {

        return `

            <small>SIMULADOR DE TRAJETÓRIAS</small>

            <h3>Sincronização orbital</h3>

            <div class="intercept-stage">

                <div class="trajectory-column">

                    <span id="intercept-elevator"
                          class="trajectory-object elevator">

                        E

                    </span>

                </div>

                <div class="trajectory-column">

                    <span id="intercept-ship"
                          class="trajectory-object ship">

                        ▲

                    </span>

                </div>

            </div>

            <div class="trajectory-labels">

                <div>
                    <small>ELEVADOR</small>
                    <strong id="intercept-elevator-height">
                        —
                    </strong>
                </div>

                <div>
                    <small>NAVE</small>
                    <strong id="intercept-ship-height">
                        —
                    </strong>
                </div>

            </div>

            <label class="module-slider-label">

                Tempo simulado

                <strong id="intercept-time">0 s</strong>

            </label>

            <input
                id="intercept-time-slider"
                type="range"
                min="0"
                max="${d.t + 2}"
                step="0.5"
                value="0"
                aria-label="Tempo simulado em segundos"
            >

            <label class="module-slider-label">

                Velocidade experimental da nave

                <strong id="intercept-speed">1 m/s</strong>

            </label>

            <input
                id="intercept-speed-slider"
                type="range"
                min="0"
                max="${Math.max(10, Math.ceil((d.height + d.t - d.offset) / d.t) + 3)}"
                step="1"
                value="${solved ? d.speed : 1}"
                aria-label="Velocidade experimental da nave"
            >

            <div id="intercept-status"
                 class="module-calculation">
            </div>

            <p class="module-note">

                Encontro programado para t = ${d.t} s.

                A simulação permite explorar as trajetórias,
                mas não substitui o envio da resposta.

            </p>

        `;

    }


    function updateIntercept() {

        const d = currentState.data;

        const t = Number(
            $("intercept-time-slider").value
        );

        const speed = Number(
            $("intercept-speed-slider").value
        );

        const elevator = d.height + t;

        const ship = d.offset + speed * t;

        const difference = Math.abs(
            elevator - ship
        );

        const maximum = Math.max(
            d.height + d.t + 5,
            elevator,
            ship,
            1
        );

        $("intercept-elevator").style.bottom =
            `${Math.max(0, elevator / maximum * 85)}%`;

        $("intercept-ship").style.bottom =
            `${Math.max(0, ship / maximum * 85)}%`;

        $("intercept-time").textContent =
            `${format(t)} s`;

        $("intercept-speed").textContent =
            `${format(speed)} m/s`;

        $("intercept-elevator-height").textContent =
            `${format(elevator)} m`;

        $("intercept-ship-height").textContent =
            `${format(ship)} m`;

        $("intercept-status").textContent =
            difference < 0.000001

                ? "As trajetórias estão na mesma altura!"

                : `Distância vertical: ${format(difference)} m`;

    }


    /* ==============================================
       RENDERIZAÇÃO DOS MÓDULOS
    ============================================== */

    function render(state) {

        init();

        currentState = state;

        const container = $("module-interactive");

        if (!state || state.n === 5) {

            container.hidden = true;
            container.innerHTML = "";

            return;

        }

        const { n, data: d, solved } = state;

        container.hidden = false;

        if (n === 1) {

            container.innerHTML =
                renderReactor(d, solved);

        }

        if (n === 2) {

            container.innerHTML =
                renderOxygen(d);

            $("module-oxygen-slider").oninput =
                updateOxygen;

            updateOxygen();

        }

        if (n === 3) {

            container.innerHTML =
                renderBlackBox(d);

            const uniqueInputs = new Set(
                d.points.map(point => point[0])
            ).size;

            const canValidate = uniqueInputs >= 2;

            const answerForm = $("answer");

            answerForm.querySelectorAll(
                "input, button"
            ).forEach(element => {

                element.disabled =
                    !canValidate || solved;

            });

            const probeButton =
                $("probe").querySelector("button");

            if (probeButton) {

                probeButton.classList.toggle(
                    "guide-highlight",
                    !canValidate && !solved
                );

            }

        }

        if (n === 4) {

            container.innerHTML =
                renderIntercept(d, solved);

            $("intercept-time-slider").oninput =
                updateIntercept;

            $("intercept-speed-slider").oninput =
                updateIntercept;

            updateIntercept();

        }

        $("reads").hidden = true;

    }


    return Object.freeze({

        init,
        render

    });

})();
