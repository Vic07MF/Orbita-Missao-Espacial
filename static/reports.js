
/* ==================================================
   ÓRBITA — RELATÓRIOS DE APRENDIZAGEM
================================================== */

window.Reports = (() => {

    "use strict";

    const $ = id => document.getElementById(id);


    /* ==============================================
       CRIAÇÃO DA INTERFACE
    ============================================== */

    function init() {

        if ($("screen-report")) {
            return;
        }

        document.querySelector("main")
            .insertAdjacentHTML("beforeend", `

                <section
                    id="screen-report"
                    class="screen"
                    hidden
                >

                    <div class="section-heading">

                        <small>RELATÓRIO DE OPERAÇÃO</small>

                        <h1>Missão cumprida!</h1>

                        <p>
                            Confira seu desempenho e
                            sua evolução na aprendizagem.
                        </p>

                    </div>

                    <div id="report-body"></div>

                </section>

            `);

    }


    /* ==============================================
       FORMATAÇÃO
    ============================================== */

    function formatDuration(seconds) {

        const minutes = Math.floor(seconds / 60);

        const remaining = seconds % 60;

        return `${minutes}min ${remaining}s`;

    }


    function stat(label, value) {

        return `

            <div class="performance-stat">

                <small>${label}</small>

                <strong>${value}</strong>

            </div>

        `;

    }


    /* ==============================================
       COMPARAÇÃO DAS AVALIAÇÕES
    ============================================== */

    function renderAssessment(results) {

        const before = results.diagnostic;

        const after = results.final;

        if (!before || !after) {

            return `

                <p>
                    Não existem duas avaliações
                    completas para comparação.
                </p>

            `;

        }

        const difference =
            after.percentage - before.percentage;

        return `

            <div class="report-comparison">

                <div class="report-comparison-item">

                    <small>ANTES DA MISSÃO</small>

                    <strong>${before.percentage}%</strong>

                    <div class="report-bar">

                        <div style="
                            width: ${before.percentage}%;
                            background: #74869e;
                        "></div>

                    </div>

                    <p>
                        ${before.correct}/${before.total}
                        questões corretas
                    </p>

                </div>

                <div class="report-comparison-item">

                    <small>DEPOIS DA MISSÃO</small>

                    <strong>${after.percentage}%</strong>

                    <div class="report-bar">

                        <div style="
                            width: ${after.percentage}%;
                        "></div>

                    </div>

                    <p>
                        ${after.correct}/${after.total}
                        questões corretas
                    </p>

                </div>

            </div>

            <div class="report-improvement">

                <small>VARIAÇÃO ENTRE AVALIAÇÕES</small>

                <strong>
                    ${difference > 0 ? "+" : ""}${difference} p.p.
                </strong>

                <p>

                    ${
                        difference > 0

                            ? "Você obteve mais acertos na avaliação final!"

                            : difference === 0

                                ? "Seu resultado permaneceu estável."

                                : "Vale revisar os conceitos e praticar novamente."
                    }

                </p>

            </div>

            <p class="module-note">

                Esta comparação indica a diferença
                entre os resultados das duas avaliações.

            </p>

        `;

    }


    /* ==============================================
       DESEMPENHO POR MÓDULO
    ============================================== */

    function renderPhases(summary) {

        return summary.phases.map(phase => `

            <article class="report-phase">

                <div class="report-phase-heading">

                    <h3>${phase.name}</h3>

                    <strong>${phase.score}/250</strong>

                </div>

                <div class="report-bar">

                    <div style="
                        width: ${phase.score / 250 * 100}%;
                    "></div>

                </div>

                <div class="report-phase-details">

                    <span>
                        ${phase.correct} acertos
                    </span>

                    <span>
                        ${phase.errors} erros
                    </span>

                    <span>
                        ${phase.hints} dicas
                    </span>

                </div>

            </article>

        `).join("");

    }


    /* ==============================================
       RECOMENDAÇÕES PEDAGÓGICAS
    ============================================== */

    function renderRecommendations(summary, results) {

        const recommendations = [];

        const reviewTopics = {

            1: "Substituição de valores em uma função.",

            2: "Raiz da função e resolução de equações.",

            3: "Coeficientes angular e linear e reconstrução de funções.",

            4: "Interseção de funções e interpretação de gráficos."

        };

        summary.phases.forEach(phase => {

            if (phase.errors >= 2 || phase.hints >= 2) {

                recommendations.push(
                    reviewTopics[phase.phaseNumber]
                );

            }

        });

        if (results.final) {

            results.final.answers.forEach(answer => {

                if (!answer.correct) {

                    recommendations.push(
                        answer.concept
                    );

                }

            });

        }

        const unique = [...new Set(recommendations)];

        if (!unique.length) {

            return `

                <p>

                    Você apresentou um bom desempenho
                    nos desafios e nas avaliações
                    disponíveis. Continue praticando
                    para consolidar seus conhecimentos.

                </p>

            `;

        }

        return `

            <p>

                Com base nas suas respostas e nas
                dificuldades observadas durante a missão,
                recomendo revisar os seguintes conteúdos:

            </p>

            <ul>

                ${unique.map(topic => `
                    <li>${topic}</li>
                `).join("")}

            </ul>

            <p>

                Você pode acessar novamente a
                Central de Treinamento para praticar.

            </p>

        `;

    }


    /* ==============================================
       RETORNAR À CENTRAL DE COMANDO
    ============================================== */

    async function goHome() {

        const button = $("report-home");

        button.disabled = true;
        button.textContent = "Salvando resultados...";

        try {

            await MissionHistory.save();

            $("screen-report").hidden = true;

            sessionStorage.removeItem(
                "orbita-mission"
            );

            sessionStorage.removeItem(
                "orbita-performance-v1"
            );

            if (window.Assessment) {
                Assessment.reset();
            }

            if (window.Onboarding) {

                Onboarding.resetMissionState();

                Onboarding.openHome();

            }

        } catch (error) {

            console.error(error);

            alert(
                "Não foi possível salvar seus resultados. " +
                "Tente novamente."
            );

        } finally {

            button.disabled = false;

            button.textContent =
                "Voltar à Central de Comando";

        }

    }


    /* ==============================================
       EXIBIR RELATÓRIO
    ============================================== */

    function show() {

        init();

        const summary =
            window.PerformanceTracker
                ? PerformanceTracker.getSummary()
                : null;

        const results =
            window.Assessment
                ? Assessment.getResults()
                : {};

        if (!summary) {

            console.warn(
                "[ÓRBITA] Desempenho indisponível."
            );

            Onboarding.openHome();

            return;

        }

        document.querySelectorAll("main > .screen")
            .forEach(screen => {

                screen.hidden = true;

            });

        $("screen-report").hidden = false;

        $("report-body").innerHTML = `

            <section class="report-hero">

                <small>OPERAÇÃO ESTABILIZAR</small>

                <h2>Estação orbital estabilizada!</h2>

                <div class="report-score">

                    ${summary.score.toLocaleString("pt-BR")}

                    <span>/ 1.000</span>

                </div>

                <p>Pontuação conquistada</p>

            </section>

            <div class="report-stats">

                ${stat("ACERTOS", summary.correct)}

                ${stat("ERROS", summary.errors)}

                ${stat(
                    "PRECISÃO",
                    summary.accuracy === null
                        ? "—"
                        : `${summary.accuracy}%`
                )}

                ${stat("DICAS", summary.hints)}

                ${stat(
                    "MÓDULOS",
                    `${summary.completedPhases}/4`
                )}

                ${stat(
                    "TEMPO",
                    formatDuration(summary.duration)
                )}

            </div>

            <article class="report-card">

                <small>AVALIAÇÃO DE APRENDIZAGEM</small>

                <h2>Antes e depois da missão</h2>

                ${renderAssessment(results)}

            </article>

            <article class="report-card">

                <small>DESEMPENHO INDIVIDUAL</small>

                <h2>Resultados por módulo</h2>

                ${renderPhases(summary)}

            </article>

            <article class="report-card">

                <small>ORIENTAÇÃO PEDAGÓGICA</small>

                <h2>Recomendações da ORBI</h2>

                <div class="guide-orbi">

                    <strong>ORBI</strong>

                    ${renderRecommendations(
                        summary,
                        results
                    )}

                </div>

            </article>

            <div class="report-actions">

                <button id="report-home">

                    Voltar à Central de Comando

                </button>

            </div>

        `;

        $("report-home").onclick = goHome;

        window.scrollTo(0, 0);

    }


    return Object.freeze({

        show,
        goHome

    });

})();
