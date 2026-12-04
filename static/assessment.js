
/* ==================================================
   ÓRBITA — AVALIAÇÃO DE APRENDIZAGEM
================================================== */

window.Assessment = (() => {

    "use strict";

    const STORAGE_KEY = "orbita-assessment-v1";

    const $ = id => document.getElementById(id);

    const QUESTIONS = {

        diagnostic: [

            {
                concept: "Cálculo de uma função",
                question: "Uma máquina utiliza a função f(x) = 2x + 3. Qual é a saída quando a entrada é 4?",
                options: ["8", "11", "14", "9"],
                correct: 1,
                explanation: "f(4) = 2 · 4 + 3 = 11."
            },

            {
                concept: "Coeficientes",
                question: "Na função f(x) = 3x + 5, quais são os coeficientes a e b?",
                options: [
                    "a = 5 e b = 3",
                    "a = 3 e b = 0",
                    "a = 3 e b = 5",
                    "a = 5 e b = 0"
                ],
                correct: 2,
                explanation: "Na forma f(x) = ax + b, a multiplica x e b é o termo constante."
            },

            {
                concept: "Comportamento da função",
                question: "O que acontece com a saída da função f(x) = -2x + 8 quando x aumenta?",
                options: [
                    "A saída diminui",
                    "A saída aumenta",
                    "A saída permanece igual",
                    "Não é possível determinar"
                ],
                correct: 0,
                explanation: "Como a = -2 é negativo, a função é decrescente."
            },

            {
                concept: "Raiz da função",
                question: "Um tanque possui 20 litros e perde 4 litros por minuto. Depois de quantos minutos estará vazio?",
                options: [
                    "4 minutos",
                    "10 minutos",
                    "16 minutos",
                    "5 minutos"
                ],
                correct: 3,
                explanation: "20 - 4t = 0. Portanto, t = 20 ÷ 4 = 5."
            },

            {
                concept: "Reconstrução da função",
                question: "Uma máquina recebe 0 e devolve 4. Quando recebe 1, devolve 7. Qual é sua função?",
                options: [
                    "f(x) = 4x + 3",
                    "f(x) = 3x + 4",
                    "f(x) = 7x + 4",
                    "f(x) = x + 7"
                ],
                correct: 1,
                explanation: "O valor inicial é 4 e a saída aumenta 3 unidades a cada unidade de x."
            }

        ],

        final: [

            {
                concept: "Cálculo de uma função",
                question: "Um equipamento utiliza a função f(x) = 3x + 2. Qual é a saída quando a entrada é 5?",
                options: ["15", "10", "17", "21"],
                correct: 2,
                explanation: "f(5) = 3 · 5 + 2 = 17."
            },

            {
                concept: "Coeficientes",
                question: "Na função f(x) = -4x + 9, quais são os coeficientes a e b?",
                options: [
                    "a = -4 e b = 9",
                    "a = 9 e b = -4",
                    "a = 4 e b = 9",
                    "a = -4 e b = 0"
                ],
                correct: 0,
                explanation: "O coeficiente angular é -4 e o coeficiente linear é 9."
            },

            {
                concept: "Comportamento da função",
                question: "O que acontece com a saída da função f(x) = 5x + 2 quando x aumenta?",
                options: [
                    "A saída diminui",
                    "A saída permanece igual",
                    "Não é possível determinar",
                    "A saída aumenta"
                ],
                correct: 3,
                explanation: "Como a = 5 é positivo, a função é crescente."
            },

            {
                concept: "Raiz da função",
                question: "Um reservatório possui 42 litros e perde 6 litros por minuto. Quando estará vazio?",
                options: [
                    "6 minutos",
                    "7 minutos",
                    "8 minutos",
                    "36 minutos"
                ],
                correct: 1,
                explanation: "42 - 6t = 0. Portanto, t = 42 ÷ 6 = 7."
            },

            {
                concept: "Reconstrução da função",
                question: "Uma máquina recebe 0 e devolve 8. Quando recebe 1, devolve 5. Qual é sua função?",
                options: [
                    "f(x) = 3x + 8",
                    "f(x) = 5x + 8",
                    "f(x) = -3x + 8",
                    "f(x) = -8x + 5"
                ],
                correct: 2,
                explanation: "O valor inicial é 8 e a variação por unidade é 5 - 8 = -3."
            }

        ]

    };


    /* ==============================================
       ESTADO
    ============================================== */

    function load() {

        try {

            return JSON.parse(
                sessionStorage.getItem(STORAGE_KEY)
            ) || {};

        } catch {

            return {};

        }

    }

    let results = load();

    let mode = null;
    let index = 0;
    let selected = null;
    let answers = [];
    let startedAt = null;
    let onComplete = null;


    function save() {

        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(results)
        );

    }


    /* ==============================================
       CRIAÇÃO DA INTERFACE
    ============================================== */

    function init() {

        if ($("screen-assessment")) {
            return;
        }

        document.querySelector("main")
            .insertAdjacentHTML("beforeend", `

                <section
                    id="screen-assessment"
                    class="screen"
                    hidden
                >

                    <div class="section-heading">

                        <small>PROGRAMA DE APRENDIZAGEM</small>

                        <h1 id="assessment-title"></h1>

                        <p id="assessment-description"></p>

                    </div>

                    <article class="assessment-card">

                        <div id="assessment-body"></div>

                    </article>

                </section>

            `);

    }


    function showScreen() {

        document.querySelectorAll("main > .screen")
            .forEach(screen => {

                screen.hidden = true;

            });

        $("screen-assessment").hidden = false;

        window.scrollTo(0, 0);

    }


    /* ==============================================
       INICIAR AVALIAÇÃO
    ============================================== */

    function start(type, callback = null) {

        if (!QUESTIONS[type]) {
            return;
        }

        init();

        mode = type;
        index = 0;
        selected = null;
        answers = [];
        startedAt = Date.now();
        onComplete = callback;

        $("assessment-title").textContent =

            type === "diagnostic"
                ? "Avaliação diagnóstica"
                : "Avaliação final";

        $("assessment-description").textContent =

            type === "diagnostic"

                ? "Vamos descobrir o que você já sabe. Não se preocupe se ainda não conhecer todos os conceitos."

                : "Agora que a estação está estabilizada, vamos verificar o que você aprendeu.";

        showScreen();

        render();

    }


    /* ==============================================
       RENDERIZAR QUESTÃO
    ============================================== */

    function render() {

        const questions = QUESTIONS[mode];

        const question = questions[index];

        $("assessment-body").innerHTML = `

            <div class="assessment-header">

                <small>
                    QUESTÃO ${index + 1} DE ${questions.length}
                </small>

                <small>
                    ${question.concept}
                </small>

            </div>

            <div class="module-progress">

                <div style="width: ${
                    index / questions.length * 100
                }%"></div>

            </div>

            <div class="guide-orbi">

                <strong>ORBI</strong>

                <p>

                    ${
                        mode === "diagnostic"

                            ? "Responda com o que você já conhece. Esta avaliação não afeta sua pontuação."

                            : "Utilize os conhecimentos adquiridos durante a missão."
                    }

                </p>

            </div>

            <h2>${question.question}</h2>

            <div class="assessment-options">

                ${question.options.map((option, i) => `

                    <button
                        type="button"
                        class="assessment-option"
                        data-option="${i}"
                        aria-pressed="false"
                    >

                        <span class="assessment-letter">
                            ${String.fromCharCode(65 + i)}
                        </span>

                        <span>${option}</span>

                    </button>

                `).join("")}

            </div>

            <div class="assessment-actions">

                <button
                    id="assessment-unknown"
                    class="secondary-button"
                >

                    Ainda não sei

                </button>

                <button
                    id="assessment-next"
                    disabled
                >

                    ${
                        index === questions.length - 1

                            ? "Finalizar avaliação"

                            : "Próxima questão"
                    }

                </button>

            </div>

        `;

        document.querySelectorAll(".assessment-option")
            .forEach(button => {

                button.onclick = () => {

                    select(Number(button.dataset.option));

                };

            });

        $("assessment-next").onclick = submit;

        $("assessment-unknown").onclick = () => {

            selected = -1;

            submit();

        };

    }


    /* ==============================================
       SELECIONAR RESPOSTA
    ============================================== */

    function select(option) {

        selected = option;

        document.querySelectorAll(".assessment-option")
            .forEach(button => {

                const active =
                    Number(button.dataset.option) === option;

                button.classList.toggle(
                    "selected",
                    active
                );

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            });

        $("assessment-next").disabled = false;

    }


    /* ==============================================
       REGISTRAR RESPOSTA
    ============================================== */

    function submit() {

        if (selected === null) {
            return;
        }

        const question = QUESTIONS[mode][index];

        answers.push({

            concept: question.concept,

            question: question.question,

            selected: selected,

            selectedText:

                selected === -1

                    ? "Ainda não sei"

                    : question.options[selected],

            correctAnswer:
                question.options[question.correct],

            correct:
                selected === question.correct,

            explanation:
                question.explanation

        });

        selected = null;

        index++;

        if (index >= QUESTIONS[mode].length) {

            finish();

        } else {

            render();

        }

    }


    /* ==============================================
       FINALIZAR AVALIAÇÃO
    ============================================== */

    function finish() {

        const correct = answers.filter(
            answer => answer.correct
        ).length;

        results[mode] = {

            correct,

            total: answers.length,

            percentage: Math.round(
                correct / answers.length * 100
            ),

            duration: Math.floor(
                (Date.now() - startedAt) / 1000
            ),

            completedAt: new Date().toISOString(),

            answers: structuredClone(answers)

        };

        save();

        renderResult();

        document.dispatchEvent(

            new CustomEvent(
                "orbita:assessment-completed",

                {
                    detail: {
                        type: mode,
                        result: structuredClone(results[mode])
                    }
                }

            )

        );

    }


    /* ==============================================
       RESULTADO
    ============================================== */

    function renderResult() {

        const result = results[mode];

        const diagnostic = results.diagnostic;

        const improvement = diagnostic

            ? result.percentage - diagnostic.percentage

            : null;

        $("assessment-body").innerHTML = `

            <div class="assessment-result">

                <small>AVALIAÇÃO CONCLUÍDA</small>

                <h2>

                    ${
                        mode === "diagnostic"

                            ? "Conhecimentos iniciais registrados!"

                            : "Parabéns por concluir sua jornada!"
                    }

                </h2>

                <div class="assessment-score">

                    ${result.correct}/${result.total}

                </div>

                <p>Questões respondidas corretamente</p>

                ${
                    mode === "final" && diagnostic

                        ? `

                            <div class="assessment-comparison">

                                <div>

                                    <small>ANTES</small>

                                    <strong>
                                        ${diagnostic.percentage}%
                                    </strong>

                                </div>

                                <div>

                                    <small>DEPOIS</small>

                                    <strong>
                                        ${result.percentage}%
                                    </strong>

                                </div>

                                <div>

                                    <small>VARIAÇÃO</small>

                                    <strong>

                                        ${
                                            improvement > 0
                                                ? "+"
                                                : ""
                                        }${improvement} p.p.

                                    </strong>

                                </div>

                            </div>

                        `

                        : ""

                }

                <div class="guide-orbi">

                    <strong>ORBI</strong>

                    <p>

                        ${
                            mode === "diagnostic"

                                ? "Agora vamos aprender e praticar esses conceitos durante a operação."

                                : "Seus resultados foram registrados. Revise as questões para consolidar seus conhecimentos."
                        }

                    </p>

                </div>

                ${
                    mode === "final"

                        ? renderReview(result)

                        : ""

                }

                <button id="assessment-continue">

                    ${
                        mode === "diagnostic"

                        ? "Continuar para o briefing"

                        : "Ver relatório de desempenho"
                    }

                </button>

            </div>

        `;

        $("assessment-continue").onclick = () => {

            $("screen-assessment").hidden = true;

            if (typeof onComplete === "function") {

                onComplete();

            } else if (window.Onboarding) {

                Onboarding.showScreen("game");

            }

        };

    }


    function renderReview(result) {

        return `

            <div class="assessment-review">

                <h3>Revisão das respostas</h3>

                ${result.answers.map((answer, i) => `

                    <details>

                        <summary>

                            ${i + 1}. ${answer.concept}

                            <span class="${
                                answer.correct
                                    ? "review-correct"
                                    : "review-incorrect"
                            }">

                                ${
                                    answer.correct
                                        ? "Correta"
                                        : "Revisar"
                                }

                            </span>

                        </summary>

                        <p>${answer.question}</p>

                        <p>
                            Sua resposta: ${answer.selectedText}
                        </p>

                        <p>
                            Resposta correta: ${answer.correctAnswer}
                        </p>

                        <div class="module-calculation">

                            ${answer.explanation}

                        </div>

                    </details>

                `).join("")}

            </div>

        `;

    }


    /* ==============================================
       INTEGRAÇÃO COM O JOGO
    ============================================== */

    function beforeMission(event) {

        if (results.diagnostic) {
            return;
        }

        event.preventDefault();

        event.stopImmediatePropagation();

        start("diagnostic", () => {

            Onboarding.openBriefing();

        });

    }


    function bindEvents() {

        init();

        $("start-briefing").addEventListener(

            "click",
            beforeMission,
            true

        );

        $("open-training").addEventListener(

            "click",

            event => {

                if (results.diagnostic) {
                    return;
                }

                event.preventDefault();

                event.stopImmediatePropagation();

                start("diagnostic", () => {

                    Onboarding.openTraining("home");

                });

            },

            true

        );

        document.addEventListener(

            "orbita:mission-completed",

            () => {

                start("final", () => {

                    if (window.Reports) {

                        Reports.show();

                    } else {

                        Onboarding.openHome();

                    }

                });

            }

        );

    }


    function reset() {

        results = {};

        sessionStorage.removeItem(STORAGE_KEY);

    }


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            bindEvents
        );

    } else {

        bindEvents();

    }


    return Object.freeze({

        start,
        reset,

        getResults() {

            return structuredClone(results);

        }

    });

})();
