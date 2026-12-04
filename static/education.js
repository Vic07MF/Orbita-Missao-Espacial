
/* ==================================================
   ÓRBITA — ASSISTÊNCIA PEDAGÓGICA

   Integração da ORBI com os desafios da missão.
================================================== */

window.Education = (() => {

    "use strict";

    const $ = id => document.getElementById(id);

    let currentPhase = null;
    let activePanel = null;
    let currentHint = null;
    let initialized = false;


    /* ==============================================
       1. CRIAÇÃO DA INTERFACE
    ============================================== */

    function init() {

        if (initialized) {
            return;
        }

        const brief = $("brief");
        const formula = $("formula");
        const feedback = $("feedback");

        if (!brief || !formula || !feedback) {
            return;
        }

        initialized = true;

        brief.insertAdjacentHTML("afterend", `

            <section id="education-panel" hidden>

                <div class="mission-orbi">

                    <div class="orbi-avatar">

                        <div class="orbi-face">
                            <span></span>
                            <span></span>
                        </div>

                    </div>

                    <div class="orbi-content">

                        <small>ORBI — ASSISTENTE DE BORDO</small>

                        <p id="education-orbi-message"></p>

                    </div>

                </div>

                <div class="education-objective">

                    <small>OBJETIVO DO DESAFIO</small>

                    <p id="education-objective"></p>

                </div>

                <div class="education-actions">

                    <button
                        type="button"
                        id="education-instructions"
                        class="secondary-button"
                        aria-expanded="false"
                    >
                        O que fazer?
                    </button>

                    <button
                        type="button"
                        id="education-concepts"
                        class="secondary-button"
                        aria-expanded="false"
                    >
                        Entender conceito
                    </button>

                    <button
                        type="button"
                        id="education-hint"
                        class="secondary-button"
                        aria-expanded="false"
                    >
                        Pedir dica
                    </button>

                </div>

                <div
                    id="education-help"
                    class="education-help"
                    aria-live="polite"
                    hidden
                >

                    <div class="education-help-header">

                        <strong id="education-help-title"></strong>

                        <button
                            type="button"
                            id="education-close"
                            class="secondary-button"
                            aria-label="Fechar ajuda"
                        >
                            ×
                        </button>

                    </div>

                    <div id="education-help-content"></div>

                </div>

            </section>

        `);


        feedback.insertAdjacentHTML("afterend", `

            <div
                id="education-feedback"
                class="education-feedback"
                aria-live="polite"
                hidden
            ></div>

            <section
                id="education-solution"
                class="education-solution"
                hidden
            >

                <small>ORBI — RESOLUÇÃO COMENTADA</small>

                <h3 id="education-solution-title"></h3>

                <div id="education-solution-content"></div>

            </section>

        `);

        bindEvents();

        console.info(
            "[ÓRBITA] Assistência pedagógica inicializada."
        );

    }


    /* ==============================================
       2. EVENTOS DOS BOTÕES
    ============================================== */

    function bindEvents() {

        $("education-instructions").onclick =
            showInstructions;

        $("education-concepts").onclick =
            showConcepts;

        $("education-hint").onclick =
            showHint;

        $("education-close").onclick =
            closeHelp;

    }


    /* ==============================================
       3. PAINEL DE AJUDA
    ============================================== */

    function openHelp(type, title, content) {

        activePanel = type;

        $("education-help-title").textContent = title;

        $("education-help-content").innerHTML = content;

        $("education-help").hidden = false;

        updateActiveButtons();

    }


    function closeHelp() {

        activePanel = null;

        $("education-help").hidden = true;

        updateActiveButtons();

    }


    function updateActiveButtons() {

        const buttons = {

            instructions: "education-instructions",
            concepts: "education-concepts",
            hint: "education-hint"

        };

        Object.entries(buttons).forEach(([type, id]) => {

            const button = $(id);

            const active = activePanel === type;

            button.classList.toggle("help-active", active);

            button.setAttribute(
                "aria-expanded",
                String(active)
            );

        });

    }


    /* ==============================================
       4. INSTRUÇÕES DO DESAFIO
    ============================================== */

    function showInstructions() {

        if (!currentPhase) {
            return;
        }

        if (activePanel === "instructions") {
            closeHelp();
            return;
        }

        const instructions =
            ORBI.getInstructions(currentPhase);

        openHelp(

            "instructions",

            "Como resolver este desafio",

            `
                <p>
                    Siga estas etapas para concluir o módulo.
                </p>

                <ol class="education-list">

                    ${instructions.map(
                        instruction => `<li>${instruction}</li>`
                    ).join("")}

                </ol>
            `

        );

    }


    /* ==============================================
       5. EXPLICAÇÕES MATEMÁTICAS
    ============================================== */

    function showConcepts() {

        if (!currentPhase) {
            return;
        }

        if (activePanel === "concepts") {
            closeHelp();
            return;
        }

        const concepts =
            ORBI.getPhaseConcepts(currentPhase);

        openHelp(

            "concepts",

            "Conceitos necessários",

            concepts.map((concept, index) => `

                <details
                    class="education-concept"
                    ${index === 0 ? "open" : ""}
                >

                    <summary>${concept.title}</summary>

                    <p>${concept.explanation}</p>

                    <div class="education-example">

                        <small>EXEMPLO</small>

                        <p>${concept.example}</p>

                    </div>

                    <p>${concept.application}</p>

                </details>

            `).join("")

        );

    }


    /* ==============================================
       6. DICAS PROGRESSIVAS
    ============================================== */

    function showHint() {

        if (!currentPhase) {
            return;
        }

        if (activePanel === "hint") {
            closeHelp();
            return;
        }

        if (!currentHint) {
            requestNextHint();
        } else {
            renderHint();
        }

    }


    function requestNextHint() {

        if (!currentPhase) {
            return;
        }

        currentHint = ORBI.getHint(currentPhase);

        if (!currentHint) {
            return;
        }

        if (currentHint.isNew) {

            document.dispatchEvent(

                new CustomEvent("orbita:hint-used", {

                    detail: {
                        phaseNumber: currentPhase,
                        level: currentHint.level
                    }

                })

            );

        }

        renderHint();

    }


    function renderHint() {

        if (!currentHint) {
            return;
        }

        openHelp(

            "hint",

            currentHint.title,

            `
                <div class="education-hint-progress">

                    ${Array.from(
                        { length: currentHint.total },
                        (_, index) => `

                            <span class="${
                                index < currentHint.level
                                    ? "hint-used"
                                    : ""
                            }"></span>

                        `
                    ).join("")}

                </div>

                <p>${currentHint.message}</p>

                ${
                    currentHint.isLast

                        ? `
                            <small>
                                Todas as dicas foram apresentadas.
                                Você também pode consultar os conceitos.
                            </small>
                        `

                        : `
                            <button
                                type="button"
                                id="education-next-hint"
                                class="secondary-button"
                            >
                                Próxima dica
                            </button>
                        `
                }

            `

        );

        const next = $("education-next-hint");

        if (next) {

            next.onclick = requestNextHint;

        }

    }


    /* ==============================================
       7. ATUALIZAÇÃO DA FASE
    ============================================== */

    function render(state) {

        init();

        if (!initialized || !state) {
            return;
        }

        const phase = ORBI.getPhase(state.n);

        if (!phase) {

            $("education-panel").hidden = true;

            clearFeedback();
            clearSolution();
            closeHelp();

            currentPhase = null;
            currentHint = null;

            return;

        }

        if (currentPhase !== state.n) {

            currentPhase = state.n;
            currentHint = null;

            closeHelp();
            clearFeedback();
            clearSolution();

        }

        $("education-panel").hidden = false;

        $("education-orbi-message").textContent =
            state.solved
                ? phase.success
                : phase.introduction;

        $("education-objective").textContent =
            phase.objective;

        $("education-hint").disabled =
            Boolean(state.solved);

        if (state.solved) {

            closeHelp();
            showSolution(state);

        }

    }


    /* ==============================================
       8. FEEDBACK PEDAGÓGICO
    ============================================== */

    function showFeedback(message, correct = false) {

        const element = $("education-feedback");

        if (!element) {
            return;
        }

        element.className =
            "education-feedback " +
            (correct ? "feedback-success" : "feedback-error");

        element.textContent = `ORBI: ${message}`;

        element.hidden = false;

    }


    function clearFeedback() {

        const element = $("education-feedback");

        if (element) {

            element.hidden = true;
            element.textContent = "";

        }

    }


    /* ==============================================
       9. FORMATAÇÃO MATEMÁTICA
    ============================================== */

    function number(value) {

        return Number(value).toLocaleString("pt-BR", {
            maximumFractionDigits: 4
        });

    }


    function expression(a, b, variable = "x") {

        const angular =
            a === 1 ? variable :
            a === -1 ? `−${variable}` :
            `${number(a)}${variable}`;

        const linear =
            b < 0
                ? ` − ${number(Math.abs(b))}`
                : b > 0
                    ? ` + ${number(b)}`
                    : "";

        return angular + linear;

    }


    /* ==============================================
       10. RESOLUÇÕES COMENTADAS
    ============================================== */

    function getSolution(state) {

        const { n, data: d } = state;

        if (n === 1) {

            return {

                title: "Construção da reta do reator",

                content: `

                    <p>
                        A função utilizada foi:
                    </p>

                    <div class="education-math">
                        f(x) = ${expression(d.a, d.b)}
                    </div>

                    ${d.points.map(([x, y]) => `

                        <div class="solution-step">

                            <small>ENTRADA x = ${number(x)}</small>

                            <p>
                                f(${number(x)}) =
                                (${number(d.a)}) · (${number(x)})
                                + (${number(d.b)})
                            </p>

                            <strong>
                                f(${number(x)}) = ${number(y)}
                            </strong>

                            <p>
                                Ponto: (${number(x)}, ${number(y)})
                            </p>

                        </div>

                    `).join("")}

                    <p>
                        Os pontos encontrados pertencem à mesma
                        reta e representam graficamente a função.
                    </p>

                    <div class="education-learning">

                        <strong>O que você aprendeu?</strong>

                        <p>
                            Substituir valores na lei de formação,
                            calcular saídas e construir pares ordenados.
                        </p>

                    </div>

                `

            };

        }


        if (n === 2) {

            const root = -d.b / d.a;

            return {

                title: "Encontrando a raiz da função",

                content: `

                    <div class="education-math">
                        V(t) = ${expression(d.a, d.b, "t")}
                    </div>

                    <p>
                        O tanque começa com ${number(d.b)} litros
                        e perde ${number(Math.abs(d.a))}
                        litros por minuto.
                    </p>

                    <div class="solution-step">

                        <small>PASSO 1 — IGUALAR A ZERO</small>

                        <p>
                            ${expression(d.a, d.b, "t")} = 0
                        </p>

                    </div>

                    <div class="solution-step">

                        <small>PASSO 2 — ISOLAR O TEMPO</small>

                        <p>
                            ${number(d.a)}t = ${number(-d.b)}
                        </p>

                        <p>
                            t = ${number(-d.b)} / (${number(d.a)})
                        </p>

                        <strong>
                            t = ${number(root)} minutos
                        </strong>

                    </div>

                    <p>
                        Nesse instante, o volume de oxigênio
                        chega a zero.
                    </p>

                    <div class="education-learning">

                        <strong>O que você aprendeu?</strong>

                        <p>
                            Calcular a raiz de uma função
                            e interpretar uma taxa de consumo.
                        </p>

                    </div>

                `

            };

        }


        if (n === 3) {

            if (!d.points || d.points.length < 2) {
                return null;
            }

            const first = d.points[0];

            const second = d.points.find(
                point => point[0] !== first[0]
            );

            if (!second) {
                return null;
            }

            const [x1, y1] = first;
            const [x2, y2] = second;

            const a = (y2 - y1) / (x2 - x1);
            const b = y1 - a * x1;

            return {

                title: "Reconstruindo a função desconhecida",

                content: `

                    <p>
                        Utilizamos duas das medições realizadas:
                    </p>

                    <div class="education-math">

                        (${number(x1)}, ${number(y1)})
                        e
                        (${number(x2)}, ${number(y2)})

                    </div>

                    <div class="solution-step">

                        <small>PASSO 1 — COEFICIENTE ANGULAR</small>

                        <p>a = (y₂ − y₁) / (x₂ − x₁)</p>

                        <p>
                            a = (${number(y2)} − (${number(y1)}))
                            /
                            (${number(x2)} − (${number(x1)}))
                        </p>

                        <strong>a = ${number(a)}</strong>

                    </div>

                    <div class="solution-step">

                        <small>PASSO 2 — COEFICIENTE LINEAR</small>

                        <p>b = y − ax</p>

                        <p>
                            b = ${number(y1)}
                            − (${number(a)}) · (${number(x1)})
                        </p>

                        <strong>b = ${number(b)}</strong>

                    </div>

                    <div class="education-math">
                        f(x) = ${expression(a, b)}
                    </div>

                    <div class="education-learning">

                        <strong>O que você aprendeu?</strong>

                        <p>
                            Determinar a lei de formação
                            de uma função a partir de dois pontos.
                        </p>

                    </div>

                `

            };

        }


        if (n === 4) {

            const height = d.height + d.t;

            const speed =
                (height - d.offset) / d.t;

            return {

                title: "Encontrando o ponto de encontro",

                content: `

                    <div class="education-math">

                        E(t) = ${expression(1, d.height, "t")}

                        <br>

                        N(t) = vt + ${number(d.offset)}

                    </div>

                    <div class="solution-step">

                        <small>PASSO 1 — ALTURA DO ELEVADOR</small>

                        <p>
                            E(${number(d.t)}) =
                            ${number(d.t)} + ${number(d.height)}
                        </p>

                        <strong>
                            E(${number(d.t)}) = ${number(height)} m
                        </strong>

                    </div>

                    <div class="solution-step">

                        <small>PASSO 2 — IGUALAR AS TRAJETÓRIAS</small>

                        <p>
                            ${number(d.t)}v + (${number(d.offset)})
                            = ${number(height)}
                        </p>

                        <p>
                            ${number(d.t)}v =
                            ${number(height - d.offset)}
                        </p>

                        <strong>
                            v = ${number(speed)} m/s
                        </strong>

                    </div>

                    <div class="education-math">

                        Encontro: (${number(d.t)}, ${number(height)})

                    </div>

                    <div class="education-learning">

                        <strong>O que você aprendeu?</strong>

                        <p>
                            Igualar duas funções e determinar
                            as condições necessárias para
                            a interseção de suas trajetórias.
                        </p>

                    </div>

                `

            };

        }

        return null;

    }


    function showSolution(state) {

        if (!state.solved) {
            return;
        }

        const solution = getSolution(state);

        if (!solution) {
            return;
        }

        $("education-solution-title").textContent =
            solution.title;

        $("education-solution-content").innerHTML =
            solution.content;

        $("education-solution").hidden = false;

    }


    function clearSolution() {

        const element = $("education-solution");

        if (element) {
            element.hidden = true;
        }

    }


    /* ==============================================
       11. REINICIAR ASSISTÊNCIA
    ============================================== */

    function reset() {

        currentPhase = null;
        currentHint = null;

        ORBI.resetHints();

        if (initialized) {

            closeHelp();
            clearFeedback();
            clearSolution();

        }

    }


    /* ==============================================
    ANÁLISE PEDAGÓGICA DAS RESPOSTAS
    ============================================== */

    function analyzeAnswer(previous, current, values) {

        const phase = previous.n;
        const d = previous.data;

        const equal = (a, b) =>
            Math.abs(a - b) < 0.000001;


        /* ==========================================
        FASE 1 — REATOR
        ========================================== */

        if (phase === 1) {

            const x = d.xs[d.points.length];

            const analysis = ORBI.analyzeFunctionAnswer({
                a: d.a,
                b: d.b,
                x,
                answer: values[0]
            });

            const correct =
                current.data.points.length > d.points.length;

            return {
                correct,
                evaluated: true,

                type: correct
                    ? "correct"
                    : analysis.type,

                message: correct
                    ? `Ponto (${x}, ${d.a * x + d.b}) confirmado! ` +
                    "Você substituiu corretamente o valor de x."
                    : analysis.message
            };

        }


        /* ==========================================
        FASE 2 — OXIGÊNIO
        ========================================== */

        if (phase === 2) {

            const analysis = ORBI.analyzeRootAnswer({
                a: d.a,
                b: d.b,
                answer: values[0]
            });

            return {
                ...analysis,
                evaluated: true,
                correct: current.solved
            };

        }


        /* ==========================================
        FASE 3 — CAIXA-PRETA
        ========================================== */

        if (phase === 3) {

            if (d.points.length < 2) {

                return {
                    correct: false,
                    evaluated: false,
                    type: "insufficient_data",
                    message:
                        "Ainda precisamos de mais informações. " +
                        "Injete pelo menos dois valores diferentes " +
                        "de x antes de validar a função."
                };

            }

            const first = d.points[0];

            const second = d.points.find(
                point => point[0] !== first[0]
            );

            if (!second) {

                return {
                    correct: false,
                    evaluated: false,
                    type: "insufficient_data",
                    message:
                        "Utilize duas entradas diferentes para " +
                        "descobrir a taxa de variação."
                };

            }

            const [x1, y1] = first;
            const [x2, y2] = second;

            const expectedA = (y2 - y1) / (x2 - x1);
            const expectedB = y1 - expectedA * x1;

            const [answerA, answerB] = values;

            const correctA = equal(answerA, expectedA);
            const correctB = equal(answerB, expectedB);

            let message;
            let type;

            if (current.solved) {

                type = "correct";

                message =
                    "Excelente! Você descobriu corretamente " +
                    "os dois coeficientes da função desconhecida.";

            } else if (correctA && !correctB) {

                type = "linear_error";

                message =
                    "O coeficiente angular está correto! " +
                    "Agora revise o coeficiente linear utilizando " +
                    "b = y - ax.";

            } else if (!correctA && correctB) {

                type = "angular_error";

                message =
                    "O coeficiente linear está correto! " +
                    "Revise a taxa de variação calculando " +
                    "a diferença de y dividida pela diferença de x.";

            } else if (
                equal(answerA, expectedB) &&
                equal(answerB, expectedA)
            ) {

                type = "swapped_coefficients";

                message =
                    "Talvez você tenha invertido os coeficientes. " +
                    "Lembre-se: a representa a taxa de variação " +
                    "e b representa o valor de f(0).";

            } else {

                type = "coefficients_error";

                message =
                    "Revise os dois coeficientes. " +
                    "Comece calculando a = Δy/Δx e depois " +
                    "utilize b = y - ax.";

            }

            return {
                correct: current.solved,
                evaluated: true,
                type,
                message
            };

        }


        /* ==========================================
        FASE 4 — INTERCEPTAÇÃO
        ========================================== */

        if (phase === 4) {

            const expectedHeight = d.height + d.t;

            const expectedSpeed =
                (expectedHeight - d.offset) / d.t;

            const [answerSpeed, answerHeight] = values;

            const correctSpeed =
                equal(answerSpeed, expectedSpeed);

            const correctHeight =
                equal(answerHeight, expectedHeight);

            let message;
            let type;

            if (current.solved) {

                type = "correct";

                message =
                    "Trajetórias sincronizadas! Você determinou " +
                    "corretamente a velocidade e a altura do encontro.";

            } else if (correctSpeed && !correctHeight) {

                type = "height_error";

                message =
                    "A velocidade está correta! " +
                    "Para encontrar a altura, substitua o instante " +
                    "solicitado na função do elevador.";

            } else if (!correctSpeed && correctHeight) {

                type = "speed_error";

                message =
                    "A altura do encontro está correta! " +
                    "Agora iguale a função da nave à altura " +
                    "encontrada e isole a velocidade v.";

            } else if (
                equal(answerSpeed, expectedHeight) &&
                equal(answerHeight, expectedSpeed)
            ) {

                type = "swapped_values";

                message =
                    "Verifique se você não inverteu os valores. " +
                    "O primeiro campo representa a velocidade " +
                    "e o segundo representa a altura.";

            } else {

                type = "intersection_error";

                message =
                    "Comece calculando a altura do elevador " +
                    "no instante solicitado. Depois, iguale " +
                    "a posição da nave a essa altura.";

            }

            return {
                correct: current.solved,
                evaluated: true,
                type,
                message
            };

        }


        return null;

    }


    /* ==============================================
    PROCESSAMENTO DA TENTATIVA
    ============================================== */

    function processAnswer(previous, current, values) {

        if (!previous || !current || previous.solved) {
            return null;
        }

        if (previous.n !== current.n) {
            return null;
        }

        const analysis = analyzeAnswer(
            previous,
            current,
            values
        );

        if (!analysis) {
            return null;
        }

        showFeedback(
            analysis.message,
            analysis.correct
        );

        if (analysis.evaluated) {

            document.dispatchEvent(

                new CustomEvent("orbita:answer-submitted", {

                    detail: {

                        phaseNumber: previous.n,

                        correct: analysis.correct,

                        errorType: analysis.correct
                            ? null
                            : analysis.type,

                        values: [...values],

                        questionId: previous.n === 1
                            ? `1-${previous.data.points.length}`
                            : String(previous.n),

                        phaseCompleted: Boolean(current.solved),

                        timestamp: new Date().toISOString()

                    }

                })

            );

        }

        return analysis;

    }



    /* ==============================================
       12. INTERFACE PÚBLICA
    ============================================== */

    return Object.freeze({

        init,
        render,
        reset,

        showInstructions,
        showConcepts,
        showHint,

        showFeedback,
        clearFeedback,

        showSolution,
        clearSolution,

        analyzeAnswer,
        processAnswer

    });
})();
