
/* ==================================================
   ÓRBITA — HISTÓRICO DE DESEMPENHO
================================================== */

window.MissionHistory = (() => {

    "use strict";

    const PLAYER_KEY = "orbita-player-id";

    const $ = id => document.getElementById(id);

    let chart = null;


    /* ==============================================
       IDENTIFICAÇÃO DO ALUNO
    ============================================== */

    function getPlayerId() {

        let id = localStorage.getItem(PLAYER_KEY);

        if (!id) {

            id = crypto.randomUUID();

            localStorage.setItem(PLAYER_KEY, id);

        }

        return id;

    }


    /* ==============================================
       COMUNICAÇÃO COM O BACK-END
    ============================================== */

    async function save() {

        const performance =
            PerformanceTracker.getSummary();

        const assessments =
            Assessment.getResults();

        if (!performance || !performance.completed) {
            throw new Error("Missão não concluída.");
        }

        const response = await fetch("/api/history", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                player_id: getPlayerId(),

                mission_id: performance.id,

                performance,

                assessments

            })

        });

        if (!response.ok) {

            throw new Error(
                "Não foi possível salvar o histórico."
            );

        }

        return response.json();

    }


    async function load() {

        const response = await fetch(
            `/api/history/${encodeURIComponent(getPlayerId())}`
        );

        if (!response.ok) {

            throw new Error(
                "Não foi possível carregar o histórico."
            );

        }

        const data = await response.json();

        return data.records;

    }


    /* ==============================================
       CRIAÇÃO DA INTERFACE
    ============================================== */

    function init() {

        if (!$("screen-history")) {

            document.querySelector("main")
                .insertAdjacentHTML("beforeend", `

                    <section
                        id="screen-history"
                        class="screen"
                        hidden
                    >

                        <div class="section-heading">

                            <small>ARQUIVO DE OPERAÇÕES</small>

                            <h1>Histórico de desempenho</h1>

                            <p>
                                Acompanhe seus resultados
                                e sua evolução a cada missão.
                            </p>

                        </div>

                        <div id="history-body"></div>

                        <div class="report-actions">

                            <button id="history-home">

                                Voltar à Central de Comando

                            </button>

                        </div>

                    </section>

                `);

        }

        $("history-home").onclick = goHome;

        const button = $("open-history");

        if (button) {

            button.disabled = false;

            button.onclick = show;

        }

    }


    /* ==============================================
       FORMATAÇÃO
    ============================================== */

    function formatDate(value) {

        return new Date(value).toLocaleString(
            "pt-BR",
            {
                dateStyle: "short",
                timeStyle: "short"
            }
        );

    }


    function formatDuration(seconds) {

        return `${Math.floor(seconds / 60)}min ${seconds % 60}s`;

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
       INDICADORES GERAIS
    ============================================== */

    function renderStats(records) {

        const scores = records.map(
            record => record.performance.score
        );

        const best = Math.max(...scores);

        const average = Math.round(

            scores.reduce(
                (total, score) => total + score,
                0
            ) / scores.length

        );

        return `

            <div class="report-stats">

                ${stat("MISSÕES CONCLUÍDAS", records.length)}

                ${stat("RECORDE PESSOAL", best)}

                ${stat("PONTUAÇÃO MÉDIA", average)}

            </div>

        `;

    }


    /* ==============================================
       COMPARAÇÃO DAS ÚLTIMAS MISSÕES
    ============================================== */

    function renderComparison(records) {

        if (records.length < 2) {

            return `

                <article class="report-card">

                    <h2>Comparação entre missões</h2>

                    <p>
                        Conclua mais uma missão para
                        comparar seus resultados.
                    </p>

                </article>

            `;

        }

        const current = records[0].performance;

        const previous = records[1].performance;

        const metrics = [

            ["Pontuação", previous.score, current.score],

            ["Acertos", previous.correct, current.correct],

            ["Erros", previous.errors, current.errors],

            ["Dicas", previous.hints, current.hints],

            [
                "Precisão",
                previous.accuracy === null
                    ? "—"
                    : `${previous.accuracy}%`,
                current.accuracy === null
                    ? "—"
                    : `${current.accuracy}%`
            ],

            [
                "Tempo",
                formatDuration(previous.duration),
                formatDuration(current.duration)
            ]

        ];

        return `

            <article class="report-card">

                <small>COMPARAÇÃO INDIVIDUAL</small>

                <h2>Últimas duas missões</h2>

                <div class="history-table-wrapper">

                    <table class="history-table">

                        <thead>

                            <tr>

                                <th>Indicador</th>

                                <th>Anterior</th>

                                <th>Atual</th>

                            </tr>

                        </thead>

                        <tbody>

                            ${metrics.map(metric => `

                                <tr>

                                    <td>${metric[0]}</td>

                                    <td>${metric[1]}</td>

                                    <td>${metric[2]}</td>

                                </tr>

                            `).join("")}

                        </tbody>

                    </table>

                </div>

            </article>

        `;

    }


    /* ==============================================
       LISTA DE MISSÕES
    ============================================== */

    function renderRecords(records) {

        return records.map((record, index) => {

            const p = record.performance;

            const before =
                record.assessments.diagnostic;

            const after =
                record.assessments.final;

            const difference = before && after

                ? after.percentage - before.percentage

                : null;

            return `

                <details class="history-record">

                    <summary>

                        <div>

                            <small>
                                MISSÃO ${records.length - index}
                            </small>

                            <h3>
                                ${formatDate(p.completedAt)}
                            </h3>

                        </div>

                        <strong>${p.score}/1000</strong>

                    </summary>

                    <div class="report-stats">

                        ${stat("ACERTOS", p.correct)}

                        ${stat("ERROS", p.errors)}

                        ${stat("DICAS", p.hints)}

                        ${stat(
                            "PRECISÃO",
                            p.accuracy === null
                                ? "—"
                                : `${p.accuracy}%`
                        )}

                        ${stat(
                            "TEMPO",
                            formatDuration(p.duration)
                        )}

                        ${stat(
                            "MÓDULOS",
                            `${p.completedPhases}/4`
                        )}

                    </div>

                    <h3>Avaliação de aprendizagem</h3>

                    <div class="report-stats">

                        ${stat(
                            "ANTES",
                            before
                                ? `${before.percentage}%`
                                : "—"
                        )}

                        ${stat(
                            "DEPOIS",
                            after
                                ? `${after.percentage}%`
                                : "—"
                        )}

                        ${stat(
                            "VARIAÇÃO",
                            difference === null
                                ? "—"
                                : `${difference > 0 ? "+" : ""}${difference} p.p.`
                        )}

                    </div>

                    <h3>Resultados por módulo</h3>

                    ${p.phases.map(phase => `

                        <div class="report-phase">

                            <div class="report-phase-heading">

                                <span>${phase.name}</span>

                                <strong>
                                    ${phase.score}/250
                                </strong>

                            </div>

                            <div class="report-bar">

                                <div style="
                                    width: ${phase.score / 250 * 100}%;
                                "></div>

                            </div>

                        </div>

                    `).join("")}

                </details>

            `;

        }).join("");

    }


    /* ==============================================
       GRÁFICO DE EVOLUÇÃO
    ============================================== */

    function drawChart(records) {

        if (chart) {

            chart.destroy();

            chart = null;

        }

        const canvas = $("history-chart");

        if (!canvas || !window.Chart) {
            return;
        }

        const ordered = [...records].reverse();

        chart = new Chart(canvas, {

            type: "line",

            data: {

                labels: ordered.map(
                    (_, index) => `Missão ${index + 1}`
                ),

                datasets: [{

                    label: "Pontuação",

                    data: ordered.map(
                        record => record.performance.score
                    ),

                    borderColor: "#7ee6d5",

                    backgroundColor: "rgba(126,230,213,.08)",

                    pointBackgroundColor: "#ffc568",

                    pointRadius: 5,

                    fill: true,

                    tension: 0.25

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        labels: {
                            color: "#a9b6c9"
                        }
                    }

                },

                scales: {

                    y: {

                        min: 0,

                        max: 1000,

                        ticks: {
                            color: "#a9b6c9"
                        },

                        grid: {
                            color: "#2b3950"
                        }

                    },

                    x: {

                        ticks: {
                            color: "#a9b6c9"
                        },

                        grid: {
                            color: "#2b3950"
                        }

                    }

                }

            }

        });

    }


    /* ==============================================
       NAVEGAÇÃO
    ============================================== */

    function goHome() {

        if (chart) {

            chart.destroy();

            chart = null;

        }

        $("screen-history").hidden = true;

        Onboarding.openHome();

    }


    async function show() {

        init();

        document.querySelectorAll("main > .screen")
            .forEach(screen => {

                screen.hidden = true;

            });

        $("screen-history").hidden = false;

        $("history-body").textContent =
            "Carregando histórico...";

        window.scrollTo(0, 0);

        try {

            const records = await load();

            if (!records.length) {

                $("history-body").innerHTML = `

                    <article class="report-card">

                        <h2>Nenhuma missão registrada</h2>

                        <p>
                            Conclua sua primeira operação
                            para acompanhar seu desempenho.
                        </p>

                    </article>

                `;

                return;

            }

            $("history-body").innerHTML = `

                ${renderStats(records)}

                <article class="report-card">

                    <small>EVOLUÇÃO INDIVIDUAL</small>

                    <h2>Pontuação ao longo das missões</h2>

                    <div class="history-chart">

                        <canvas id="history-chart"></canvas>

                    </div>

                </article>

                ${renderComparison(records)}

                <article class="report-card">

                    <small>REGISTROS COMPLETOS</small>

                    <h2>Missões anteriores</h2>

                    ${renderRecords(records)}

                </article>

            `;

            drawChart(records);

        } catch (error) {

            $("history-body").textContent =
                error.message;

        }

    }


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            init
        );

    } else {

        init();

    }


    return Object.freeze({

        save,
        load,
        show,
        getPlayerId

    });

})();
