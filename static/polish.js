
/* ==================================================
   ÓRBITA — REFINAMENTO E NAVEGAÇÃO
================================================== */

window.Polish = (() => {

    "use strict";

    const $ = id => document.getElementById(id);

    function updateHome() {

        const button = $("start-briefing");

        if (!button) return;

        const activeMission =
            sessionStorage.getItem("orbita-mission");

        button.textContent = activeMission
            ? "Continuar missão"
            : "Iniciar missão";

    }

    /* ==============================================
       RETORNO À CENTRAL DE COMANDO
    ============================================== */

    function createMissionNavigation() {

        const screen = $("screen-game");

        if (!screen || $("game-home")) return;

        const navigation = document.createElement("div");

        navigation.className = "game-navigation";

        navigation.innerHTML = `
            <button
                id="game-home"
                class="secondary-button"
                type="button"
            >
                ← Central de Comando
            </button>

            <span>
                Seu progresso será mantido nesta aba.
            </span>
        `;

        screen.prepend(navigation);

        $("game-home").onclick = () => {

            const confirmed = confirm(
                "Deseja retornar à Central de Comando? " +
                "Você poderá continuar sua missão depois."
            );

            if (!confirmed) return;

            Onboarding.openHome();

            updateHome();

        };

    }

    /* ==============================================
       SOBRE O OBJETO DE APRENDIZAGEM
    ============================================== */

    function createAbout() {

        if ($("screen-about")) return;

        document.querySelector("main")
            .insertAdjacentHTML("beforeend", `

                <section
                    id="screen-about"
                    class="screen"
                    hidden
                >

                    <div class="section-heading">

                        <small>INFORMAÇÕES ACADÊMICAS</small>

                        <h1>Sobre o ÓRBITA</h1>

                        <p>
                            Matemática, experimentação
                            e exploração espacial.
                        </p>

                    </div>

                    <article class="report-card">

                        <small>O PROJETO</small>

                        <h2>ÓRBITA — Operação Estabilizar</h2>

                        <p>
                            O ÓRBITA é um objeto de aprendizagem
                            digital e interativo desenvolvido
                            para auxiliar o ensino de funções
                            do primeiro grau.
                        </p>

                        <p>
                            Por meio de uma narrativa espacial,
                            o estudante resolve problemas
                            matemáticos para recuperar os
                            sistemas de uma estação orbital.
                        </p>

                    </article>

                    <article class="report-card">

                        <small>PÚBLICO-ALVO</small>

                        <h2>Para quem foi desenvolvido?</h2>

                        <p>
                            Estudantes que estão iniciando
                            ou revisando o estudo de funções
                            do primeiro grau, especialmente
                            nos anos finais do Ensino
                            Fundamental e no Ensino Médio.
                        </p>

                    </article>

                    <article class="report-card">

                        <small>OBJETIVOS PEDAGÓGICOS</small>

                        <h2>O que você poderá aprender?</h2>

                        <ul>
                            <li>Compreender o conceito de função.</li>
                            <li>Relacionar entradas e saídas.</li>
                            <li>Calcular valores de uma função.</li>
                            <li>Interpretar gráficos cartesianos.</li>
                            <li>Identificar os coeficientes a e b.</li>
                            <li>Compreender crescimento e decrescimento.</li>
                            <li>Determinar a raiz de uma função.</li>
                            <li>Reconstruir funções a partir de medições.</li>
                            <li>Identificar a interseção de duas funções.</li>
                        </ul>

                    </article>

                    <article class="report-card">

                        <small>METODOLOGIA</small>

                        <h2>Como acontece a aprendizagem?</h2>

                        <p>
                            O sistema combina aprendizagem
                            baseada em problemas, gamificação,
                            experimentação interativa e
                            assistência pedagógica contextualizada.
                        </p>

                        <p>
                            A orientadora virtual ORBI oferece
                            instruções, explicações, dicas
                            progressivas e feedback durante
                            os desafios.
                        </p>

                        <p>
                            A ORBI utiliza regras programadas
                            e respostas contextualizadas,
                            sem depender de serviços externos
                            de inteligência artificial.
                        </p>

                    </article>

                    <article class="report-card">

                        <small>AVALIAÇÃO</small>

                        <h2>Acompanhamento da aprendizagem</h2>

                        <p>
                            O estudante realiza uma avaliação
                            diagnóstica antes da missão e uma
                            avaliação final após os desafios.
                        </p>

                        <p>
                            O sistema registra acertos, erros,
                            dicas, pontuação e tempo de conclusão,
                            permitindo acompanhar o desempenho
                            individual ao longo das partidas.
                        </p>

                        <p>
                            A comparação entre avaliações
                            constitui um indicador de desempenho,
                            não uma comprovação isolada
                            de aprendizagem.
                        </p>

                    </article>

                    <article class="report-card">

                        <small>TECNOLOGIAS</small>

                        <h2>Desenvolvimento do sistema</h2>

                        <div class="about-technologies">

                            <span>Python</span>
                            <span>FastAPI</span>
                            <span>SQLite</span>
                            <span>HTML</span>
                            <span>CSS</span>
                            <span>JavaScript</span>
                            <span>Chart.js</span>
                            <span>Canvas API</span>

                        </div>

                    </article>

                    <div class="report-actions">

                        <button id="about-home">
                            Voltar à Central de Comando
                        </button>

                    </div>

                </section>

            `);

        $("about-home").onclick = () => {

            $("screen-about").hidden = true;

            Onboarding.openHome();

        };

        const menu = document.querySelector(
            "#screen-home .menu-actions"
        );

        if (menu && !$("open-about")) {

            menu.insertAdjacentHTML("beforeend", `
                <button
                    id="open-about"
                    class="secondary-button"
                    type="button"
                >
                    Sobre o objeto de aprendizagem
                </button>
            `);

            $("open-about").onclick = showAbout;

        }

    }

    function showAbout() {

        document.querySelectorAll("main > .screen")
            .forEach(screen => {

                screen.hidden = true;

            });

        $("screen-about").hidden = false;

        window.scrollTo(0, 0);

    }

    /* ==============================================
       INICIALIZAÇÃO
    ============================================== */

    function init() {

        createMissionNavigation();

        createAbout();

        updateHome();

        document.addEventListener(
            "orbita:screen-change",
            event => {

                if (event.detail.current === "home") {

                    updateHome();

                }

            }
        );

        console.info(
            "[ÓRBITA] Refinamentos de interface carregados."
        );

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

        updateHome,
        showAbout

    });

})();
