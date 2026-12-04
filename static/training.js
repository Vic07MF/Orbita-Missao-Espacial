
/* ==================================================
   ÓRBITA — CENTRAL DE TREINAMENTO

   Aulas interativas sobre funções do primeiro grau.
   Integração com ORBI e Chart.js.
================================================== */

window.Training = (() => {

    "use strict";

    /* ==============================================
       1. ESTADO DO TREINAMENTO
    ============================================== */

    let currentLesson = 0;
    let chart = null;
    let initialized = false;

    const $ = id => document.getElementById(id);


    /* ==============================================
       2. FUNÇÕES MATEMÁTICAS AUXILIARES
    ============================================== */

    function format(value) {

        if (!Number.isFinite(value)) {
            return "Indefinido";
        }

        return Number(
            value.toFixed(2)
        ).toLocaleString("pt-BR");

    }


    function formula(a, b, name = "f(x)") {

        const angular =
            a === 1 ? "x" :
            a === -1 ? "-x" :
            a === 0 ? "" :
            `${format(a)}x`;

        if (a === 0) {
            return `${name} = ${format(b)}`;
        }

        const linear =
            b > 0 ? ` + ${format(b)}` :
            b < 0 ? ` - ${format(Math.abs(b))}` :
            "";

        return `${name} = ${angular}${linear}`;

    }


    function points(a, b, min = -5, max = 5) {

        return [
            { x: min, y: a * min + b },
            { x: max, y: a * max + b }
        ];

    }


    /* ==============================================
       3. COMPONENTES DA INTERFACE
    ============================================== */

    function slider(id, label, min, max, value, step = 1) {

        return `
            <div class="control-group">

                <label class="control-label" for="${id}">

                    <span>${label}</span>

                    <span
                        class="control-value"
                        id="${id}-value"
                    >
                        ${format(value)}
                    </span>

                </label>

                <input
                    type="range"
                    id="${id}"
                    min="${min}"
                    max="${max}"
                    value="${value}"
                    step="${step}"
                >

            </div>
        `;

    }


    function plot() {

        return `
            <div class="training-plot">

                <canvas
                    id="training-chart"
                    aria-label="Gráfico matemático interativo"
                    role="img"
                ></canvas>

            </div>
        `;

    }


    function result() {

        return `
            <div
                class="training-result"
                id="training-result"
                aria-live="polite"
            ></div>
        `;

    }


    function readSlider(id) {

        const value = Number($(id).value);

        $(`${id}-value`).textContent = format(value);

        return value;

    }


    function watch(ids, callback) {

        ids.forEach(id => {

            $(id).addEventListener(
                "input",
                callback
            );

        });

        callback();

    }


    function setResult(content) {

        $("training-result").innerHTML = content;

    }


    function setInteractive(content) {

        $("training-interactive").innerHTML = content;

    }


    /* ==============================================
       4. GRÁFICOS INTERATIVOS
    ============================================== */

    const colors = {
        cyan: "#7ee6d5",
        gold: "#ffc568",
        pink: "#f18a9d",
        grid: "rgba(169, 182, 201, 0.12)",
        axis: "rgba(169, 182, 201, 0.55)",
        text: "#a9b6c9"
    };


    function lineDataset(label, data, color) {

        return {
            label,
            data,
            showLine: true,
            borderColor: color,
            backgroundColor: color,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0
        };

    }


    function pointDataset(label, data, color) {

        return {
            label,
            data,
            showLine: false,
            backgroundColor: color,
            borderColor: color,
            pointRadius: 5,
            pointHoverRadius: 7
        };

    }


    function destroyChart() {

        if (chart) {
            chart.destroy();
            chart = null;
        }

    }


    function drawChart(
        datasets,
        {
            xMin = -5,
            xMax = 5,
            yMin = -15,
            yMax = 15,
            xLabel = "x",
            yLabel = "y"
        } = {}
    ) {

        const canvas = $("training-chart");

        if (!canvas || !window.Chart) {
            return;
        }

        if (chart) {

            chart.data.datasets = datasets;

            chart.options.scales.x.min = xMin;
            chart.options.scales.x.max = xMax;

            chart.options.scales.y.min = yMin;
            chart.options.scales.y.max = yMax;

            chart.update("none");

            return;

        }

        const gridColor = context =>
            context.tick.value === 0
                ? colors.axis
                : colors.grid;

        chart = new Chart(canvas, {

            type: "scatter",

            data: {
                datasets
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,
                animation: false,

                plugins: {

                    legend: {
                        labels: {
                            color: colors.text,
                            boxWidth: 12
                        }
                    },

                    tooltip: {
                        callbacks: {
                            label(context) {

                                const { x, y } = context.parsed;

                                return (
                                    `(${format(x)}, ${format(y)})`
                                );

                            }
                        }
                    }

                },

                scales: {

                    x: {

                        type: "linear",
                        min: xMin,
                        max: xMax,

                        title: {
                            display: true,
                            text: xLabel,
                            color: colors.text
                        },

                        ticks: {
                            color: colors.text
                        },

                        grid: {
                            color: gridColor
                        }

                    },

                    y: {

                        min: yMin,
                        max: yMax,

                        title: {
                            display: true,
                            text: yLabel,
                            color: colors.text
                        },

                        ticks: {
                            color: colors.text
                        },

                        grid: {
                            color: gridColor
                        }

                    }

                }

            }

        });

    }


    /* ==============================================
       5. AULA 01 — CONCEITO DE FUNÇÃO
    ============================================== */

    function renderFunctionMachine() {

        setInteractive(`

            <h3>Máquina de funções</h3>

            <p>
                Escolha uma entrada e observe
                o resultado produzido pela máquina.
            </p>

            <div class="training-formula">
                f(x) = 2x + 3
            </div>

            <div class="function-machine">

                <div class="machine-box">
                    <small>ENTRADA</small>
                    <strong id="machine-input">2</strong>
                </div>

                <span class="machine-arrow">→</span>

                <div class="machine-box machine-process">
                    <small>PROCESSAMENTO</small>
                    <strong>2x + 3</strong>
                </div>

                <span class="machine-arrow">→</span>

                <div class="machine-box">
                    <small>SAÍDA</small>
                    <strong id="machine-output">7</strong>
                </div>

            </div>

            <div class="training-controls">

                ${slider(
                    "machine-x",
                    "Valor de entrada (x)",
                    -5, 5, 2
                )}

            </div>

            ${result()}

        `);

        watch(["machine-x"], () => {

            const x = readSlider("machine-x");
            const y = 2 * x + 3;

            $("machine-input").textContent = format(x);
            $("machine-output").textContent = format(y);

            setResult(`
                f(${format(x)}) =
                2 · (${format(x)}) + 3
                = <strong>${format(y)}</strong>
            `);

        });

    }


    /* ==============================================
       6. AULA 02 — LEI DE FORMAÇÃO
    ============================================== */

    function renderFirstDegree() {

        setInteractive(`

            <h3>Construa sua própria função</h3>

            <p>
                Altere os coeficientes e a entrada.
                Observe como o resultado se modifica.
            </p>

            <div
                class="training-formula"
                id="dynamic-formula"
            ></div>

            <div class="training-controls">

                ${slider(
                    "function-a",
                    "Coeficiente angular (a)",
                    -5, 5, 2
                )}

                ${slider(
                    "function-b",
                    "Coeficiente linear (b)",
                    -5, 5, 1
                )}

                ${slider(
                    "function-x",
                    "Entrada (x)",
                    -5, 5, 2
                )}

            </div>

            ${result()}

        `);

        watch(
            ["function-a", "function-b", "function-x"],
            () => {

                const a = readSlider("function-a");
                const b = readSlider("function-b");
                const x = readSlider("function-x");

                const y = a * x + b;

                $("dynamic-formula").textContent =
                    formula(a, b);

                setResult(`

                    f(${format(x)}) =
                    (${format(a)}) · (${format(x)})
                    + (${format(b)})

                    = <strong>${format(y)}</strong>

                    ${a === 0 ? `
                        <p class="training-note">
                            Atenção: quando a = 0,
                            temos uma função constante,
                            e não uma função do primeiro grau.
                        </p>
                    ` : ""}

                `);

            }
        );

    }


    /* ==============================================
       7. AULA 03 — VARIÁVEIS
    ============================================== */

    function renderVariables() {

        setInteractive(`

            <h3>Monitoramento de oxigênio</h3>

            <p>
                Observe como o tempo influencia
                a quantidade de oxigênio.
            </p>

            <div class="training-formula">
                V(t) = 60 - 6t
            </div>

            <div class="oxygen-tank">

                <div
                    class="oxygen-fill"
                    id="training-oxygen-fill"
                ></div>

                <strong id="training-oxygen-value">
                    60 L
                </strong>

            </div>

            <div class="training-controls">

                ${slider(
                    "oxygen-time",
                    "Tempo (minutos)",
                    0, 10, 0
                )}

            </div>

            ${result()}

        `);

        watch(["oxygen-time"], () => {

            const t = readSlider("oxygen-time");
            const volume = 60 - 6 * t;

            $("training-oxygen-fill").style.height =
                `${volume / 60 * 100}%`;

            $("training-oxygen-value").textContent =
                `${format(volume)} L`;

            setResult(`

                <p>
                    Variável independente:
                    <strong>t = ${format(t)} min</strong>
                </p>

                <p>
                    Variável dependente:
                    <strong>V(t) = ${format(volume)} L</strong>
                </p>

                ${
                    volume === 0
                        ? "O reservatório está vazio."
                        : "O volume depende do tempo escolhido."
                }

            `);

        });

    }


    /* ==============================================
       8. AULA 04 — COEFICIENTES
    ============================================== */

    function renderCoefficients() {

        setInteractive(`

            <h3>Controle a inclinação da reta</h3>

            ${plot()}

            <div class="training-controls">

                ${slider(
                    "coefficient-a",
                    "Coeficiente angular (a)",
                    -4, 4, 2
                )}

                ${slider(
                    "coefficient-b",
                    "Coeficiente linear (b)",
                    -5, 5, 1
                )}

            </div>

            ${result()}

        `);

        watch(
            ["coefficient-a", "coefficient-b"],
            () => {

                const a = readSlider("coefficient-a");
                const b = readSlider("coefficient-b");

                drawChart([

                    lineDataset(
                        formula(a, b),
                        points(a, b),
                        colors.cyan
                    ),

                    pointDataset(
                        "Interceptação em y",
                        [{ x: 0, y: b }],
                        colors.gold
                    )

                ], {
                    yMin: -25,
                    yMax: 25
                });

                setResult(`

                    <strong>${formula(a, b)}</strong>

                    <p>
                        a = ${format(a)}:
                        a cada aumento de uma unidade em x,
                        y varia ${format(a)} unidade(s).
                    </p>

                    <p>
                        b = ${format(b)}:
                        a reta intercepta o eixo vertical
                        no ponto (0, ${format(b)}).
                    </p>

                    ${a === 0 ? `
                        <p>
                            Neste caso, a função é constante.
                        </p>
                    ` : ""}

                `);

            }
        );

    }


    /* ==============================================
       9. AULA 05 — PARES ORDENADOS E GRÁFICOS
    ============================================== */

    function renderOrderedPairs() {

        setInteractive(`

            <h3>Construa os pontos da reta</h3>

            <div class="training-formula">
                f(x) = 2x + 1
            </div>

            ${plot()}

            <div class="training-controls">

                ${slider(
                    "pair-x",
                    "Escolha um valor de x",
                    -5, 5, 0
                )}

                <button id="add-training-point">
                    Registrar ponto
                </button>

                <button
                    id="clear-training-points"
                    class="secondary-button"
                >
                    Limpar pontos
                </button>

            </div>

            <table class="training-table">

                <thead>
                    <tr>
                        <th>x</th>
                        <th>f(x)</th>
                        <th>Par ordenado</th>
                    </tr>
                </thead>

                <tbody id="training-points-table"></tbody>

            </table>

            ${result()}

        `);

        const registered = [];


        function update() {

            const x = readSlider("pair-x");
            const y = 2 * x + 1;

            const datasets = [];

            if (registered.length >= 2) {

                datasets.push(

                    lineDataset(
                        "Reta construída",
                        points(2, 1),
                        colors.cyan
                    )

                );

            }

            datasets.push(

                pointDataset(
                    "Pontos registrados",
                    [...registered],
                    colors.cyan
                ),

                pointDataset(
                    "Ponto atual",
                    [{ x, y }],
                    colors.gold
                )

            );

            drawChart(datasets);

            $("training-points-table").innerHTML =
                registered.map(point => `

                    <tr>
                        <td>${format(point.x)}</td>
                        <td>${format(point.y)}</td>
                        <td>
                            (${format(point.x)}, ${format(point.y)})
                        </td>
                    </tr>

                `).join("");

            setResult(`

                Ponto atual:
                <strong>
                    (${format(x)}, ${format(y)})
                </strong>

                <p>
                    ${
                        registered.length >= 2
                            ? "Dois pontos distintos permitem determinar a reta."
                            : "Registre pelo menos dois pontos diferentes."
                    }
                </p>

            `);

        }


        $("add-training-point").addEventListener(
            "click",
            () => {

                const x = readSlider("pair-x");

                if (!registered.some(p => p.x === x)) {

                    registered.push({
                        x,
                        y: 2 * x + 1
                    });

                    registered.sort((a, b) => a.x - b.x);

                }

                update();

            }
        );


        $("clear-training-points").addEventListener(
            "click",
            () => {

                registered.length = 0;
                update();

            }
        );


        watch(["pair-x"], update);

    }


    /* ==============================================
       10. AULA 06 — CRESCIMENTO E DECRESCIMENTO
    ============================================== */

    function renderGrowth() {

        setInteractive(`

            <h3>Qual é o comportamento da função?</h3>

            ${plot()}

            <div class="training-controls">

                ${slider(
                    "growth-a",
                    "Coeficiente angular (a)",
                    -4, 4, 2
                )}

            </div>

            ${result()}

        `);

        watch(["growth-a"], () => {

            const a = readSlider("growth-a");

            const classification =
                a > 0 ? "Crescente" :
                a < 0 ? "Decrescente" :
                "Constante";

            const color =
                a > 0 ? colors.cyan :
                a < 0 ? colors.pink :
                colors.gold;

            drawChart([

                lineDataset(
                    formula(a, 2),
                    points(a, 2),
                    color
                )

            ], {
                yMin: -25,
                yMax: 25
            });

            setResult(`

                <strong style="color: ${color}">
                    ${classification}
                </strong>

                <p>
                    ${
                        a > 0
                            ? "Quando x aumenta, y também aumenta."
                            : a < 0
                                ? "Quando x aumenta, y diminui."
                                : "O valor de y não se altera. A função não é de primeiro grau."
                    }
                </p>

            `);

        });

    }


    /* ==============================================
       11. AULA 07 — RAIZ DA FUNÇÃO
    ============================================== */

    function renderRoot() {

        setInteractive(`

            <h3>Onde a reta cruza o eixo x?</h3>

            ${plot()}

            <div class="training-controls">

                ${slider(
                    "root-a",
                    "Coeficiente angular (a)",
                    -4, 4, 2
                )}

                ${slider(
                    "root-b",
                    "Coeficiente linear (b)",
                    -8, 8, -4
                )}

            </div>

            ${result()}

        `);

        watch(["root-a", "root-b"], () => {

            const a = readSlider("root-a");
            const b = readSlider("root-b");

            const datasets = [

                lineDataset(
                    formula(a, b),
                    points(a, b, -10, 10),
                    colors.cyan
                )

            ];

            if (a !== 0) {

                const root = -b / a;

                datasets.push(

                    pointDataset(
                        "Raiz da função",
                        [{ x: root, y: 0 }],
                        colors.gold
                    )

                );

                setResult(`

                    <strong>
                        Raiz: x = ${format(root)}
                    </strong>

                    <p>
                        x = -b/a
                    </p>

                    <p>
                        x = -(${format(b)}) / (${format(a)})
                        = ${format(root)}
                    </p>

                `);

            } else {

                setResult(
                    b === 0
                        ? "A função é nula: todos os valores de x são raízes."
                        : "A função é constante e não possui raiz."
                );

            }

            drawChart(datasets, {
                xMin: -10,
                xMax: 10,
                yMin: -50,
                yMax: 50
            });

        });

    }


    /* ==============================================
       12. AULA 08 — ESTUDO DO SINAL
    ============================================== */

    function renderSign() {

        setInteractive(`

            <h3>Acima ou abaixo do eixo x?</h3>

            <div class="training-formula">
                f(x) = 2x - 4
            </div>

            ${plot()}

            <div class="training-controls">

                ${slider(
                    "sign-x",
                    "Valor de x",
                    -5, 5, 0
                )}

            </div>

            ${result()}

        `);

        watch(["sign-x"], () => {

            const x = readSlider("sign-x");
            const y = 2 * x - 4;

            const color =
                y > 0 ? colors.cyan :
                y < 0 ? colors.pink :
                colors.gold;

            drawChart([

                lineDataset(
                    "Valores negativos",
                    points(2, -4, -5, 2),
                    colors.pink
                ),

                lineDataset(
                    "Valores positivos",
                    points(2, -4, 2, 5),
                    colors.cyan
                ),

                pointDataset(
                    "Raiz",
                    [{ x: 2, y: 0 }],
                    colors.gold
                ),

                pointDataset(
                    "Ponto atual",
                    [{ x, y }],
                    color
                )

            ]);

            setResult(`

                f(${format(x)}) =
                <strong>${format(y)}</strong>

                <p style="color: ${color}">
                    ${
                        y > 0
                            ? "Função positiva: ponto acima do eixo x."
                            : y < 0
                                ? "Função negativa: ponto abaixo do eixo x."
                                : "Função nula: ponto sobre o eixo x."
                    }
                </p>

                <p>
                    Negativa: x &lt; 2<br>
                    Nula: x = 2<br>
                    Positiva: x &gt; 2
                </p>

            `);

        });

    }


    /* ==============================================
       13. AULA 09 — DOMÍNIO E IMAGEM
    ============================================== */

    function renderDomainRange() {

        setInteractive(`

            <h3>Limites de uma situação real</h3>

            <div class="training-formula">
                V(t) = 20 - 2t
            </div>

            ${plot()}

            <div class="training-controls">

                ${slider(
                    "domain-time",
                    "Tempo (minutos)",
                    0, 15, 5
                )}

            </div>

            ${result()}

        `);

        watch(["domain-time"], () => {

            const t = readSlider("domain-time");
            const volume = 20 - 2 * t;

            const valid = t <= 10;

            drawChart([

                lineDataset(
                    "Domínio físico",
                    points(-2, 20, 0, 10),
                    colors.cyan
                ),

                {
                    ...lineDataset(
                        "Extrapolação inválida",
                        points(-2, 20, 10, 15),
                        colors.pink
                    ),
                    borderDash: [6, 5]
                },

                pointDataset(
                    "Ponto atual",
                    [{ x: t, y: volume }],
                    valid ? colors.gold : colors.pink
                )

            ], {
                xMin: 0,
                xMax: 15,
                yMin: -10,
                yMax: 25,
                xLabel: "Tempo (min)",
                yLabel: "Volume (L)"
            });

            setResult(`

                <strong>
                    V(${format(t)}) = ${format(volume)} L
                </strong>

                <p>
                    ${
                        valid
                            ? "Este valor pertence ao domínio físico do problema."
                            : "O resultado matemático é negativo, mas um reservatório não pode conter um volume negativo."
                    }
                </p>

                <p>
                    Domínio: [0, 10] minutos.<br>
                    Imagem: [0, 20] litros.
                </p>

            `);

        });

    }


    /* ==============================================
       14. AULA 10 — INTERSEÇÃO DE RETAS
    ============================================== */

    function renderIntersection() {

        setInteractive(`

            <h3>Sincronize duas trajetórias</h3>

            ${plot()}

            <div class="training-controls">

                ${slider(
                    "intersection-a",
                    "Velocidade da segunda nave",
                    0, 5, 3
                )}

                ${slider(
                    "intersection-b",
                    "Posição inicial da segunda nave",
                    -4, 8, 0
                )}

            </div>

            ${result()}

        `);

        watch(
            ["intersection-a", "intersection-b"],
            () => {

                const a = readSlider("intersection-a");
                const b = readSlider("intersection-b");

                // Primeira trajetória: E(t) = t + 6
                // Segunda trajetória: N(t) = at + b

                const datasets = [

                    lineDataset(
                        "E(t) = t + 6",
                        points(1, 6, 0, 10),
                        colors.cyan
                    ),

                    lineDataset(
                        formula(a, b, "N(t)"),
                        points(a, b, 0, 10),
                        colors.gold
                    )

                ];

                if (a === 1) {

                    setResult(
                        b === 6
                            ? "As trajetórias coincidem: existem infinitos pontos em comum."
                            : "As retas são paralelas: não existe ponto de encontro."
                    );

                } else {

                    const t = (6 - b) / (a - 1);
                    const position = t + 6;

                    if (t >= 0 && t <= 10) {

                        datasets.push(

                            pointDataset(
                                "Encontro",
                                [{ x: t, y: position }],
                                colors.pink
                            )

                        );

                    }

                    setResult(`

                        <p>
                            Para encontrar a interseção:
                        </p>

                        <strong>
                            t + 6 =
                            ${format(a)}t + (${format(b)})
                        </strong>

                        <p>
                            Instante: ${format(t)}
                        </p>

                        <p>
                            Posição: ${format(position)}
                        </p>

                        ${
                            t < 0
                                ? "<p>O encontro ocorreu antes do início da simulação.</p>"
                                : t > 10
                                    ? "<p>O encontro está fora do intervalo exibido.</p>"
                                    : "<p>As duas naves ocupam a mesma posição nesse instante.</p>"
                        }

                    `);

                }

                drawChart(datasets, {
                    xMin: 0,
                    xMax: 10,
                    yMin: -5,
                    yMax: 60,
                    xLabel: "Tempo",
                    yLabel: "Posição"
                });

            }
        );

    }


    /* ==============================================
       15. CONTEÚDO DAS AULAS
    ============================================== */

    const lessons = [

        {
            title: "O que é uma função?",

            concepts: ["function"],

            message:
                "Imagine uma máquina: você fornece uma entrada, " +
                "ela realiza uma operação e produz uma saída.",

            note:
                "Cada entrada permitida possui exatamente uma saída.",

            render: renderFunctionMachine
        },

        {
            title: "Função do primeiro grau",

            concepts: ["firstDegree"],

            message:
                "A lei de formação funciona como um conjunto " +
                "de instruções matemáticas para nosso sistema.",

            note:
                "Para ser uma função do primeiro grau, a deve ser diferente de zero.",

            render: renderFirstDegree
        },

        {
            title: "Variáveis dependentes e independentes",

            concepts: ["variables"],

            message:
                "Observe o reservatório. O tempo passa e o volume " +
                "de oxigênio se modifica como consequência.",

            note:
                "A variável independente é a entrada. A dependente é o resultado.",

            render: renderVariables
        },

        {
            title: "Coeficientes angular e linear",

            concepts: ["angular", "linear"],

            message:
                "Experimente alterar os coeficientes. " +
                "Cada um possui uma função diferente no gráfico.",

            note:
                "Conhecendo dois pontos distintos, podemos calcular a = Δy/Δx e depois b = y - ax.",

            render: renderCoefficients
        },

        {
            title: "Pares ordenados e gráficos",

            concepts: ["orderedPair", "graph"],

            message:
                "Registre algumas coordenadas. " +
                "Vamos transformar números em uma representação visual.",

            note:
                "Dois pontos com valores diferentes de x determinam uma reta.",

            render: renderOrderedPairs
        },

        {
            title: "Função crescente e decrescente",

            concepts: ["growth"],

            message:
                "O sinal do coeficiente angular revela " +
                "como nosso sistema se comporta.",

            note:
                "Observe o que acontece quando a passa de positivo para negativo.",

            render: renderGrowth
        },

        {
            title: "Raiz da função",

            concepts: ["root"],

            message:
                "Precisamos identificar o ponto em que " +
                "o resultado da função é exatamente zero.",

            note:
                "A raiz de f(x) = ax + b é x = -b/a, quando a ≠ 0.",

            render: renderRoot
        },

        {
            title: "Estudo do sinal",

            concepts: ["sign"],

            message:
                "A posição da reta em relação ao eixo horizontal " +
                "nos ajuda a identificar o sinal da função.",

            note:
                "A raiz separa os intervalos em que a função possui sinais diferentes.",

            render: renderSign
        },

        {
            title: "Domínio e imagem",

            concepts: ["domainRange"],

            message:
                "Nem tudo que é matematicamente possível " +
                "faz sentido dentro da estação.",

            note:
                "O contexto do problema pode restringir os valores de entrada e saída.",

            render: renderDomainRange
        },

        {
            title: "Interseção entre duas funções",

            concepts: ["intersection"],

            message:
                "Para sincronizar duas naves, precisamos descobrir " +
                "quando suas posições serão iguais.",

            note:
                "Igualar as funções permite encontrar seus pontos em comum.",

            render: renderIntersection
        }

    ];


    /* ==============================================
       16. RENDERIZAÇÃO DAS AULAS
    ============================================== */

    function renderLesson() {

        destroyChart();

        const lesson = lessons[currentLesson];

        $("training-label").textContent =
            `AULA ${String(currentLesson + 1).padStart(2, "0")}`;

        $("training-title").textContent =
            lesson.title;

        $("training-counter").textContent =
            `${currentLesson + 1} de ${lessons.length}`;

        $("training-progress-fill").style.width =
            `${(currentLesson + 1) / lessons.length * 100}%`;


        // Comunicação com a ORBI

        ORBI.speak({

            titleId: "training-orbi-title",
            messageId: "training-orbi-message",

            title: lesson.title,
            message: lesson.message

        });


        // Conteúdo teórico

        const content = lesson.concepts

            .map(key => ORBI.getConcept(key))

            .filter(Boolean)

            .map(concept => `

                <div class="training-concept">

                    <h3>${concept.title}</h3>

                    <p>${concept.explanation}</p>

                    <div class="training-example">

                        <small>EXEMPLO</small>

                        <p>${concept.example}</p>

                    </div>

                    <p>${concept.application}</p>

                </div>

            `).join("");


        $("training-content").innerHTML = `

            ${content}

            <div class="training-note">

                <strong>ORBI — Lembre-se</strong>

                <p>${lesson.note}</p>

            </div>

        `;


        // Laboratório interativo

        lesson.render();


        // Navegação

        $("training-prev").disabled =
            currentLesson === 0;

        $("training-next").hidden =
            currentLesson === lessons.length - 1;

        $("training-finish").hidden =
            currentLesson !== lessons.length - 1;

    }


    /* ==============================================
       17. NAVEGAÇÃO ENTRE AULAS
    ============================================== */

    function next() {

        if (currentLesson < lessons.length - 1) {

            currentLesson++;
            renderLesson();

        }

    }


    function previous() {

        if (currentLesson > 0) {

            currentLesson--;
            renderLesson();

        }

    }


    function start() {

        currentLesson = 0;

        renderLesson();

    }


    /* ==============================================
       18. INICIALIZAÇÃO
    ============================================== */

    function init() {

        if (initialized) {
            return;
        }

        initialized = true;

        $("training-next").addEventListener(
            "click",
            next
        );

        $("training-prev").addEventListener(
            "click",
            previous
        );

        document.addEventListener(
            "orbita:screen-change",
            event => {

                if (event.detail.current !== "training") {
                    destroyChart();
                }

            }
        );

        console.info(
            "[ÓRBITA] Central de treinamento inicializada."
        );

    }


    /* ==============================================
       19. INTERFACE PÚBLICA
    ============================================== */

    return Object.freeze({

        init,
        start,
        next,
        previous,

        getProgress() {

            return {
                current: currentLesson + 1,
                total: lessons.length
            };

        }

    });

})();


/* ==================================================
   INICIALIZAÇÃO AUTOMÁTICA
================================================== */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        () => Training.init(),
        { once: true }
    );

} else {

    Training.init();

}
