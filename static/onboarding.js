
/* ==================================================
   ÓRBITA — ONBOARDING

   Responsável pela navegação, apresentação
   e inicialização da experiência educacional.
================================================== */

window.Onboarding = (() => {

    "use strict";

    /* ==============================================
       1. ESTADO DA NAVEGAÇÃO
    ============================================== */

    const state = {
        currentScreen: "home",
        previousScreen: null,
        trainingOrigin: "home",
        missionStarted: false
    };

    const screens = {
        home: "screen-home",
        briefing: "screen-briefing",
        training: "screen-training",
        game: "screen-game"
    };


    /* ==============================================
       2. FUNÇÕES AUXILIARES
    ============================================== */

    function getElement(id) {
        return document.getElementById(id);
    }


    function bindClick(id, callback) {

        const element = getElement(id);

        if (element) {
            element.addEventListener("click", callback);
        }

    }


    function scrollToTop() {

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

    }


    /* ==============================================
       3. CONTROLE DAS TELAS
    ============================================== */

    function showScreen(screenName) {

        if (!Object.hasOwn(screens, screenName)) {
            console.warn(
                `Tela desconhecida: ${screenName}`
            );

            return false;
        }

        const target = getElement(screens[screenName]);

        if (!target) {
            return false;
        }

        state.previousScreen = state.currentScreen;
        state.currentScreen = screenName;

        Object.entries(screens).forEach(
            ([name, id]) => {

                const element = getElement(id);

                if (element) {
                    element.hidden = name !== screenName;
                }

            }
        );

        scrollToTop();

        const heading = target.querySelector("h1");

        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
        }

        document.dispatchEvent(
            new CustomEvent("orbita:screen-change", {
                detail: {
                    current: state.currentScreen,
                    previous: state.previousScreen
                }
            })
        );

        return true;

    }


    /* ==============================================
       4. MENU INICIAL
    ============================================== */

    function openHome() {

        showScreen("home");

    }


    /* ==============================================
       5. BRIEFING DA MISSÃO
    ============================================== */

    function openBriefing() {

        showScreen("briefing");

    }


    /* ==============================================
       6. CENTRAL DE TREINAMENTO
    ============================================== */

    function openTraining(origin = "home") {

        state.trainingOrigin = origin;

        showScreen("training");

        if (window.ORBI) {

            const message = ORBI.getMessage("training");

            ORBI.speak({
                titleId: "training-orbi-title",
                messageId: "training-orbi-message",
                title: message.title,
                message: message.message
            });

        }

        if (
            window.Training &&
            typeof window.Training.start === "function"
        ) {

            window.Training.start();

        }

    }


    function leaveTraining() {

        if (state.trainingOrigin === "briefing") {

            openBriefing();

        } else {

            openHome();

        }

    }


    /* ==============================================
       7. INICIALIZAÇÃO DA MISSÃO
    ============================================== */

    function startMission() {

        if (!showScreen("game")) {
            return;
        }

        if (!state.missionStarted) {

            if (window.ORBI) {
                ORBI.resetHints();
            }

            state.missionStarted = true;

            document.dispatchEvent(
                new CustomEvent("orbita:mission-start", {
                    detail: {
                        startedAt: new Date().toISOString()
                    }
                })
            );

        }

        // Aguarda a tela ficar visível antes de
        // atualizar o tamanho dos gráficos.

        requestAnimationFrame(() => {

            window.dispatchEvent(new Event("resize"));

            const canvas = getElement("plot");

            if (
                canvas &&
                window.Chart &&
                typeof Chart.getChart === "function"
            ) {

                const chart = Chart.getChart(canvas);

                if (chart) {
                    chart.resize();
                    chart.update("none");
                }

            }

        });

    }


    /* ==============================================
       8. REINICIALIZAÇÃO
    ============================================== */

    function resetMissionState() {

        state.missionStarted = false;

        if (window.ORBI) {
            ORBI.resetHints();
        }

        showScreen("briefing");

    }


    /* ==============================================
       9. EVENTOS DOS BOTÕES
    ============================================== */

    function bindEvents() {

        // Menu inicial

        bindClick("start-briefing", openBriefing);

        bindClick("open-training", () => {
            openTraining("home");
        });


        // Briefing

        bindClick("briefing-back", openHome);

        bindClick("briefing-skip", startMission);

        bindClick("briefing-training", () => {
            openTraining("briefing");
        });


        // Treinamento

        bindClick("training-home", leaveTraining);

        bindClick("training-finish", startMission);

    }


    /* ==============================================
       10. INICIALIZAÇÃO DO ONBOARDING
    ============================================== */

    let initialized = false;


    function init() {

        if (initialized) {
            return;
        }

        initialized = true;

        bindEvents();

        showScreen("home");

        console.info(
            "[ÓRBITA] Sistema de navegação inicializado."
        );

    }


    /* ==============================================
       11. INTERFACE PÚBLICA
    ============================================== */

    return Object.freeze({

        init,

        showScreen,
        openHome,
        openBriefing,
        openTraining,
        leaveTraining,
        startMission,
        resetMissionState,

        getState() {
            return { ...state };
        }

    });

})();


/* ==================================================
   INICIALIZAÇÃO AUTOMÁTICA
================================================== */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        () => Onboarding.init(),
        { once: true }
    );

} else {

    Onboarding.init();

}

