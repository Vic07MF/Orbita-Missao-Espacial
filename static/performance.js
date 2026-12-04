
/* ==================================================
   ÓRBITA — PONTUAÇÃO E DESEMPENHO
================================================== */

window.PerformanceTracker = (() => {

    "use strict";

    const STORAGE_KEY = "orbita-performance-v1";

    const RULES = Object.freeze({

        completion: 150,
        bonus: 100,
        errorPenalty: 10,
        hintPenalty: 5,
        maxPhaseScore: 250,
        maxMissionScore: 1000

    });

    const PHASES = {

        1: "Reator",
        2: "Oxigênio",
        3: "Caixa-preta",
        4: "Interceptação"

    };

    let data = null;
    let initialized = false;


    /* ==============================================
       CRIAÇÃO DOS REGISTROS
    ============================================== */

    function createPhase(number) {

        return {

            phaseNumber: number,
            name: PHASES[number],

            attempts: 0,
            correct: 0,
            errors: 0,
            hints: 0,
            measurements: 0,

            firstTryCorrect: 0,

            completed: false,

            startedAt: null,
            completedAt: null,

            score: 0,

            questions: {},
            errorTypes: {},
            history: []

        };

    }


    function createMission() {

        return {

            id: null,

            startedAt: new Date().toISOString(),
            completedAt: null,

            completed: false,

            phases: {

                1: createPhase(1),
                2: createPhase(2),
                3: createPhase(3),
                4: createPhase(4)

            }

        };

    }


    /* ==============================================
       PERSISTÊNCIA LOCAL
    ============================================== */

    function save() {

        if (!data) {
            return;
        }

        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );

    }


    function load() {

        try {

            const saved =
                sessionStorage.getItem(STORAGE_KEY);

            if (!saved) {
                return null;
            }

            const parsed = JSON.parse(saved);

            const missionId =
                sessionStorage.getItem("orbita-mission");

            if (
                !missionId ||
                parsed.id !== missionId
            ) {
                return null;
            }

            return parsed;

        } catch (error) {

            console.warn(
                "[ÓRBITA] Não foi possível recuperar o desempenho.",
                error
            );

            return null;

        }

    }


    /* ==============================================
       PONTUAÇÃO
    ============================================== */

    function calculateScore(phase) {

        if (!phase.completed) {
            return 0;
        }

        const bonus = Math.max(

            0,

            RULES.bonus -
            phase.errors * RULES.errorPenalty -
            phase.hints * RULES.hintPenalty

        );

        return RULES.completion + bonus;

    }


    function getSummary() {

        if (!data) {
            return null;
        }

        const phases = Object.values(data.phases);

        const sum = property =>
            phases.reduce(
                (total, phase) =>
                    total + phase[property],
                0
            );

        const attempts = sum("attempts");
        const correct = sum("correct");

        const duration = Math.max(

            0,

            Math.floor(

                (
                    new Date(
                        data.completedAt || Date.now()
                    ).getTime() -

                    new Date(
                        data.startedAt
                    ).getTime()
                ) / 1000

            )

        );

        return {

            id: data.id,

            startedAt: data.startedAt,
            completedAt: data.completedAt,

            completed: data.completed,

            score: phases.reduce(
                (total, phase) =>
                    total + calculateScore(phase),
                0
            ),

            maxScore: RULES.maxMissionScore,

            attempts,
            correct,

            errors: sum("errors"),
            hints: sum("hints"),

            firstTryCorrect:
                sum("firstTryCorrect"),

            measurements:
                sum("measurements"),

            completedPhases:
                phases.filter(
                    phase => phase.completed
                ).length,

            accuracy: attempts

                ? Math.round(
                    correct / attempts * 100
                )

                : null,

            duration,

            phases: structuredClone(phases)

        };

    }


    /* ==============================================
       INÍCIO DA MISSÃO
    ============================================== */

    function startMission(missionId, state, fresh = false) {

        if (!fresh) {

            const previous = load();

            if (previous) {

                data = previous;

                updateInterface();

                return;

            }

        }

        data = createMission();

        data.id = missionId;

        if (data.phases[state.n]) {

            data.phases[state.n].startedAt =
                new Date().toISOString();

        }

        save();

        updateInterface();

    }


    /* ==============================================
       REGISTRO DE RESPOSTAS
    ============================================== */

    function recordAnswer(event) {

        if (!data || data.completed) {
            return;
        }

        const detail = event.detail;

        const phase =
            data.phases[detail.phaseNumber];

        if (!phase || phase.completed) {
            return;
        }

        phase.attempts++;

        const questionId =
            detail.questionId;

        if (!phase.questions[questionId]) {

            phase.questions[questionId] = {

                attempts: 0,
                correct: false

            };

        }

        const question =
            phase.questions[questionId];

        question.attempts++;

        if (detail.correct) {

            phase.correct++;

            question.correct = true;

            if (question.attempts === 1) {

                phase.firstTryCorrect++;

            }

        } else {

            phase.errors++;

            const type =
                detail.errorType || "general_error";

            phase.errorTypes[type] =
                (phase.errorTypes[type] || 0) + 1;

        }

        phase.history.push({

            questionId,

            correct: detail.correct,

            values: detail.values,

            errorType: detail.errorType,

            timestamp: detail.timestamp

        });

        save();

        updateInterface();

    }


    /* ==============================================
       REGISTRO DE DICAS
    ============================================== */

    function recordHint(event) {

        if (!data || data.completed) {
            return;
        }

        const phase =
            data.phases[event.detail.phaseNumber];

        if (!phase || phase.completed) {
            return;
        }

        phase.hints++;

        save();

        updateInterface();

    }


    /* ==============================================
       REGISTRO DE MEDIÇÕES
    ============================================== */

    function recordMeasurement(event) {

        if (!data || data.completed) {
            return;
        }

        const phase =
            data.phases[event.detail.phaseNumber];

        if (!phase) {
            return;
        }

        phase.measurements++;

        save();

    }


    /* ==============================================
       CONCLUSÃO DE FASE
    ============================================== */

    function completePhase(event) {

        if (!data || data.completed) {
            return;
        }

        const phase =
            data.phases[event.detail.phaseNumber];

        if (!phase || phase.completed) {
            return;
        }

        phase.completed = true;

        phase.completedAt =
            event.detail.completedAt;

        phase.score =
            calculateScore(phase);

        save();

        updateInterface();

    }


    /* ==============================================
       MUDANÇA DE FASE
    ============================================== */

    function changePhase(event) {

        if (!data || data.completed) {
            return;
        }

        const phase =
            data.phases[event.detail.current];

        if (phase && !phase.startedAt) {

            phase.startedAt =
                new Date().toISOString();

        }

        save();

        updateInterface();

    }


    /* ==============================================
       CONCLUSÃO DA MISSÃO
    ============================================== */

    function completeMission(event) {

        if (!data || data.completed) {
            return;
        }

        data.completed = true;

        data.completedAt =
            event.detail.completedAt;

        save();

        updateInterface();

        document.dispatchEvent(

            new CustomEvent(
                "orbita:performance-ready",

                {
                    detail: getSummary()
                }

            )

        );

    }


    /* ==============================================
       INTERFACE DE DESEMPENHO
    ============================================== */

    function createInterface() {

        if (
            document.getElementById(
                "performance-panel"
            )
        ) {
            return;
        }

        const nav =
            document.querySelector(
                "#screen-game nav"
            );

        if (!nav) {
            return;
        }

        nav.insertAdjacentHTML("afterend", `

            <section id="performance-panel"
                     class="performance-panel">

                <div class="performance-stat">

                    <small>PONTUAÇÃO</small>

                    <strong id="performance-score">
                        0
                    </strong>

                    <span>de 1.000 pontos</span>

                </div>

                <div class="performance-stat">

                    <small>ACERTOS</small>

                    <strong id="performance-correct">
                        0
                    </strong>

                    <span>respostas corretas</span>

                </div>

                <div class="performance-stat">

                    <small>PRECISÃO</small>

                    <strong id="performance-accuracy">
                        —
                    </strong>

                    <span>taxa de acertos</span>

                </div>

                <div class="performance-stat">

                    <small>DICAS</small>

                    <strong id="performance-hints">
                        0
                    </strong>

                    <span>consultadas</span>

                </div>

                <div class="performance-stat">

                    <small>MÓDULOS</small>

                    <strong id="performance-phases">
                        0/4
                    </strong>

                    <span>estabilizados</span>

                </div>

            </section>

        `);

    }


    function updateInterface() {

        createInterface();

        const summary = getSummary();

        if (!summary) {
            return;
        }

        const values = {

            "performance-score":
                summary.score.toLocaleString("pt-BR"),

            "performance-correct":
                summary.correct,

            "performance-accuracy":
                summary.accuracy === null
                    ? "—"
                    : `${summary.accuracy}%`,

            "performance-hints":
                summary.hints,

            "performance-phases":
                `${summary.completedPhases}/4`

        };

        Object.entries(values).forEach(

            ([id, value]) => {

                const element =
                    document.getElementById(id);

                if (element) {

                    element.textContent = value;

                }

            }

        );

    }


    /* ==============================================
       EVENTOS
    ============================================== */

    function init() {

        if (initialized) {
            return;
        }

        initialized = true;

        document.addEventListener(
            "orbita:answer-submitted",
            recordAnswer
        );

        document.addEventListener(
            "orbita:hint-used",
            recordHint
        );

        document.addEventListener(
            "orbita:measurement",
            recordMeasurement
        );

        document.addEventListener(
            "orbita:phase-completed",
            completePhase
        );

        document.addEventListener(
            "orbita:phase-changed",
            changePhase
        );

        document.addEventListener(
            "orbita:mission-completed",
            completeMission
        );

        console.info(
            "[ÓRBITA] Sistema de desempenho inicializado."
        );

    }


    init();


    return Object.freeze({

        RULES,

        startMission,

        getSummary,

        updateInterface,

        getData() {

            return data
                ? structuredClone(data)
                : null;

        }

    });

})();
