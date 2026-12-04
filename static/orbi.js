
/* ==================================================
   ORBI — ORIENTADORA ROBÓTICA DE BORDO INTELIGENTE

   Assistente educacional baseada em regras.
   Não utiliza APIs externas ou IA generativa.
================================================== */

window.ORBI = (() => {

    "use strict";

    /* ==============================================
       1. IDENTIDADE DA ASSISTENTE
    ============================================== */

    const identity = {
        name: "ORBI",
        fullName: "Orientadora Robótica de Bordo Inteligente",
        role: "Assistente educacional e de navegação",
        version: "1.0.0"
    };


    /* ==============================================
       2. MENSAGENS NARRATIVAS
    ============================================== */

    const messages = {

        welcome: {
            title: "Bem-vindo à estação orbital!",
            message:
                "Olá, cadete! Sou a ORBI, sua assistente de bordo. " +
                "Estarei ao seu lado durante toda a operação."
        },

        briefing: {
            title: "Transmissão prioritária",
            message:
                "Detectamos falhas em quatro módulos essenciais da estação. " +
                "Seus conhecimentos sobre funções do primeiro grau serão " +
                "fundamentais para restabelecer nossos sistemas."
        },

        training: {
            title: "Preparação para a missão",
            message:
                "Antes de assumir o controle da estação, podemos revisar " +
                "os conceitos matemáticos necessários. Explore os exemplos " +
                "e experimente alterar os valores."
        },

        missionStart: {
            title: "Operação iniciada",
            message:
                "Todos os sistemas de monitoramento estão ativos. " +
                "Vamos recuperar a estação, um módulo de cada vez!"
        },

        assessmentStart: {
            title: "Verificação de conhecimentos",
            message:
                "Vamos verificar o que você aprendeu. Resolva os desafios " +
                "com atenção e utilize os conhecimentos adquiridos."
        },

        missionComplete: {
            title: "Operação concluída!",
            message:
                "Os quatro módulos foram estabilizados. " +
                "Excelente trabalho, cadete! Vamos analisar seu desempenho " +
                "e identificar tudo o que você aprendeu."
        }

    };


    /* ==============================================
       3. BASE DE CONHECIMENTO MATEMÁTICO
    ============================================== */

    const concepts = {

        function: {
            title: "O que é uma função?",
            explanation:
                "Uma função estabelece uma relação entre dois conjuntos. " +
                "Cada valor de entrada possui exatamente um valor de saída.",
            example:
                "Se f(x) = 2x + 3, quando x = 2, temos f(2) = 7.",
            application:
                "Podemos utilizar funções para representar o comportamento " +
                "dos sistemas da estação orbital."
        },

        firstDegree: {
            title: "Função do primeiro grau",
            explanation:
                "Uma função do primeiro grau possui a forma f(x) = ax + b, " +
                "em que a e b são números reais e a é diferente de zero.",
            example:
                "Na função f(x) = 3x + 2, temos a = 3 e b = 2.",
            application:
                "Essa função pode representar grandezas que variam " +
                "a uma taxa constante."
        },

        variables: {
            title: "Variáveis dependentes e independentes",
            explanation:
                "A variável independente é o valor de entrada, geralmente x. " +
                "A variável dependente é o resultado, geralmente y ou f(x), " +
                "que depende do valor escolhido para x.",
            example:
                "Em f(x) = 2x + 1, se x = 3, então y = 7.",
            application:
                "O tempo pode ser a variável independente, enquanto " +
                "a quantidade de oxigênio depende do tempo."
        },

        angular: {
            title: "Coeficiente angular",
            explanation:
                "O coeficiente angular a representa a taxa de variação " +
                "da função. Ele indica quanto y varia quando x aumenta " +
                "uma unidade.",
            example:
                "Em f(x) = 4x + 2, cada aumento de uma unidade em x " +
                "provoca um aumento de quatro unidades em y.",
            application:
                "Pode representar a velocidade de uma nave ou a taxa " +
                "de consumo de oxigênio."
        },

        linear: {
            title: "Coeficiente linear",
            explanation:
                "O coeficiente linear b representa o valor da função " +
                "quando x = 0. No gráfico, indica onde a reta intercepta " +
                "o eixo vertical.",
            example:
                "Em f(x) = 3x + 5, temos f(0) = 5.",
            application:
                "Pode representar a quantidade inicial de combustível " +
                "ou a posição inicial de uma nave."
        },

        orderedPair: {
            title: "Pares ordenados",
            explanation:
                "Um par ordenado é representado por (x, y). " +
                "O primeiro valor indica a posição horizontal e o segundo " +
                "indica a posição vertical no plano cartesiano.",
            example:
                "Se f(2) = 7, o ponto correspondente é (2, 7).",
            application:
                "Os pares ordenados permitem registrar e visualizar " +
                "as medições dos sistemas da estação."
        },

        graph: {
            title: "Gráfico da função",
            explanation:
                "O gráfico de uma função do primeiro grau é uma reta. " +
                "Podemos construí-la calculando pelo menos dois pontos " +
                "com valores diferentes de x.",
            example:
                "Para f(x) = 2x + 1, os pontos (0, 1) e (1, 3) " +
                "pertencem à mesma reta.",
            application:
                "Os gráficos permitem acompanhar o comportamento " +
                "dos sistemas e prever valores futuros."
        },

        growth: {
            title: "Função crescente e decrescente",
            explanation:
                "Quando a > 0, a função é crescente. " +
                "Quando a < 0, a função é decrescente. " +
                "Se a = 0, temos uma função constante, " +
                "que não é uma função do primeiro grau.",
            example:
                "f(x) = 2x + 1 é crescente, enquanto " +
                "g(x) = -3x + 5 é decrescente.",
            application:
                "Uma quantidade de oxigênio que diminui ao longo " +
                "do tempo pode ser representada por uma função decrescente."
        },

        root: {
            title: "Raiz da função",
            explanation:
                "A raiz é o valor de x para o qual f(x) = 0. " +
                "Para encontrá-la, resolvemos ax + b = 0, " +
                "obtendo x = -b/a.",
            example:
                "Em f(x) = 2x - 8, a raiz é x = 4.",
            application:
                "Podemos descobrir em quanto tempo um reservatório " +
                "atingirá o nível zero."
        },

        sign: {
            title: "Estudo do sinal",
            explanation:
                "Estudar o sinal significa identificar os valores de x " +
                "para os quais a função é positiva, negativa ou igual a zero. " +
                "A raiz separa os intervalos de sinais.",
            example:
                "Em f(x) = x - 3, a função é negativa para x < 3, " +
                "nula em x = 3 e positiva para x > 3.",
            application:
                "Permite identificar intervalos em que determinado " +
                "sistema está acima ou abaixo de um limite."
        },

        domainRange: {
            title: "Domínio e imagem",
            explanation:
                "O domínio é o conjunto de entradas permitidas. " +
                "A imagem é o conjunto de resultados produzidos. " +
                "Em situações reais, o contexto pode restringir esses valores.",
            example:
                "Se V(t) = 20 - 2t representa um reservatório até esvaziar, " +
                "podemos considerar o domínio de 0 a 10 minutos " +
                "e a imagem de 0 a 20 litros.",
            application:
                "Nem todo valor matematicamente possível representa " +
                "uma situação fisicamente válida."
        },

        reconstruction: {
            title: "Reconstrução de uma função",
            explanation:
                "Conhecendo dois pontos com valores diferentes de x, " +
                "podemos calcular a = (y2 - y1) / (x2 - x1). " +
                "Depois, substituímos um dos pontos na função " +
                "para encontrar b = y - ax.",
            example:
                "Com os pontos (0, 4) e (2, 10), " +
                "temos a = (10 - 4) / (2 - 0) = 3 e b = 4.",
            application:
                "Permite descobrir a lei de formação de um sistema " +
                "quando conhecemos apenas algumas de suas medições."
        },

        intersection: {
            title: "Interseção entre duas funções",
            explanation:
                "O ponto de interseção ocorre quando duas funções " +
                "possuem o mesmo valor de y para o mesmo valor de x. " +
                "Para encontrá-lo, igualamos suas expressões. " +
                "Retas paralelas distintas não possuem interseção.",
            example:
                "Se f(x) = 2x + 1 e g(x) = x + 4, " +
                "igualamos 2x + 1 = x + 4. " +
                "Encontramos x = 3 e y = 7.",
            application:
                "Podemos calcular quando duas naves estarão " +
                "na mesma posição."
        }

    };


    /* ==============================================
       4. ORIENTAÇÕES DAS QUATRO FASES
    ============================================== */

    const phases = {

        1: {
            name: "Reator",

            introduction:
                "Cadete, o reator perdeu sua calibração. " +
                "Precisamos reconstruir seu gráfico para recuperar " +
                "o fornecimento de energia.",

            objective:
                "Calcule os valores da função para as entradas solicitadas " +
                "e registre os pontos no plano cartesiano.",

            concepts: [
                "firstDegree",
                "variables",
                "orderedPair",
                "graph"
            ],

            instructions: [
                "Observe a lei de formação apresentada.",
                "Identifique o valor de x solicitado.",
                "Substitua x na expressão da função.",
                "Realize primeiro a multiplicação e depois a soma.",
                "Informe o resultado encontrado.",
                "Repita o processo para os demais pontos."
            ],

            hints: [
                "Comece identificando o valor de x solicitado.",
                "Substitua x na expressão f(x) = ax + b.",
                "Calcule primeiro a multiplicação entre a e x. " +
                "Depois, some o coeficiente b."
            ],

            success:
                "Reator estabilizado! Você utilizou a lei de formação " +
                "para calcular pares ordenados e construir uma reta."
        },

        2: {
            name: "Oxigênio",

            introduction:
                "Alerta, cadete! Nosso suprimento de oxigênio " +
                "está diminuindo. Precisamos calcular o tempo restante.",

            objective:
                "Determine em qual instante a quantidade de oxigênio " +
                "atingirá o valor zero.",

            concepts: [
                "angular",
                "linear",
                "growth",
                "root",
                "domainRange"
            ],

            instructions: [
                "Observe a função que representa o oxigênio.",
                "Identifique a quantidade inicial.",
                "Identifique a taxa de consumo.",
                "Iguale a função a zero.",
                "Isole a variável que representa o tempo.",
                "Informe o resultado encontrado."
            ],

            hints: [
                "Precisamos descobrir quando a quantidade de oxigênio " +
                "será igual a zero.",
                "Iguale a expressão da função a zero.",
                "Utilize a relação t = -b/a para encontrar " +
                "o instante em que o reservatório estará vazio."
            ],

            success:
                "Suprimento protegido! Você encontrou a raiz " +
                "de uma função decrescente e interpretou seu significado."
        },

        3: {
            name: "Caixa-preta",

            introduction:
                "Encontramos um sistema cuja programação foi perdida. " +
                "Precisamos investigar suas entradas e saídas.",

            objective:
                "Descubra os coeficientes a e b da função desconhecida " +
                "utilizando os dados coletados.",

            concepts: [
                "angular",
                "linear",
                "orderedPair",
                "reconstruction"
            ],

            instructions: [
                "Envie valores de entrada para o sistema.",
                "Observe os resultados produzidos.",
                "Registre pelo menos dois pontos com entradas diferentes.",
                "Calcule a variação de y dividida pela variação de x.",
                "Utilize um dos pontos para descobrir b.",
                "Informe os dois coeficientes."
            ],

            hints: [
                "Experimente utilizar x = 0 como uma das entradas.",
                "O resultado de f(0) corresponde ao coeficiente b.",
                "Para descobrir a, divida a diferença entre os valores " +
                "de y pela diferença entre os valores de x."
            ],

            success:
                "Caixa-preta recuperada! Você descobriu a lei de formação " +
                "de uma função utilizando suas entradas e saídas."
        },

        4: {
            name: "Interceptação",

            introduction:
                "Uma nave de suporte está se aproximando da estação. " +
                "Precisamos sincronizar suas trajetórias.",

            objective:
                "Determine o valor necessário para que as duas trajetórias " +
                "se encontrem no instante solicitado.",

            concepts: [
                "firstDegree",
                "angular",
                "linear",
                "intersection"
            ],

            instructions: [
                "Observe as duas funções apresentadas.",
                "Identifique o instante de encontro solicitado.",
                "Substitua esse instante nas duas expressões.",
                "Iguale os valores das duas funções.",
                "Isole a incógnita.",
                "Informe o resultado solicitado."
            ],

            hints: [
                "No encontro, as duas trajetórias possuem a mesma posição.",
                "Substitua o instante solicitado nas duas funções.",
                "Iguale as expressões obtidas e isole a incógnita."
            ],

            success:
                "Interceptação concluída! Você utilizou a igualdade " +
                "entre duas funções para sincronizar as trajetórias."
        }

    };


    /* ==============================================
       5. CONSULTA DE MENSAGENS E CONCEITOS
    ============================================== */

    function getMessage(key) {
        return messages[key] ?? {
            title: "Transmissão da ORBI",
            message: "Estou aqui para ajudar você durante a operação."
        };
    }


    function getConcept(key) {
        return concepts[key] ?? null;
    }


    function getPhase(phaseNumber) {
        return phases[phaseNumber] ?? null;
    }


    function getInstructions(phaseNumber) {
        return getPhase(phaseNumber)?.instructions ?? [];
    }


    function getPhaseConcepts(phaseNumber) {

        const phase = getPhase(phaseNumber);

        if (!phase) {
            return [];
        }

        return phase.concepts
            .map(key => getConcept(key))
            .filter(Boolean);
    }


    /* ==============================================
       6. SISTEMA DE DICAS PROGRESSIVAS
    ============================================== */

    const hintProgress = new Map();


    function getHint(phaseNumber) {

        const phase = getPhase(phaseNumber);

        if (!phase) {
            return null;
        }

        const current = hintProgress.get(phaseNumber) ?? 0;

        const index = Math.min(
            current,
            phase.hints.length - 1
        );

        hintProgress.set(
            phaseNumber,
            Math.min(current + 1, phase.hints.length)
        );

        return {
            title: `Dica ${index + 1} de ${phase.hints.length}`,
            message: phase.hints[index],
            level: index + 1,
            total: phase.hints.length,
            isLast: index === phase.hints.length - 1,
            isNew: current < phase.hints.length
        };
    }


    function resetHints(phaseNumber = null) {

        if (phaseNumber === null) {
            hintProgress.clear();
            return;
        }

        hintProgress.delete(phaseNumber);
    }


    /* ==============================================
       7. IDENTIFICAÇÃO DE POSSÍVEIS ERROS
    ============================================== */

    function approximatelyEqual(first, second) {

        return Math.abs(first - second) < 0.000001;
    }


    function analyzeFunctionAnswer({
        a,
        b,
        x,
        answer
    }) {

        if (![a, b, x, answer].every(Number.isFinite)) {
            return {
                correct: false,
                type: "invalid",
                message: "Informe um valor numérico válido."
            };
        }

        const expected = a * x + b;

        if (approximatelyEqual(answer, expected)) {
            return {
                correct: true,
                type: "correct",
                message:
                    "Excelente, cadete! Você calculou corretamente " +
                    "o valor da função."
            };
        }

        if (approximatelyEqual(answer, a * x)) {
            return {
                correct: false,
                type: "missing_b",
                message:
                    "Parece que você calculou a multiplicação, " +
                    "mas pode ter esquecido de somar o coeficiente b."
            };
        }

        if (
            x < 0 &&
            approximatelyEqual(answer, a * Math.abs(x) + b)
        ) {
            return {
                correct: false,
                type: "sign_error",
                message:
                    "Detectei um possível erro de sinal. " +
                    "Observe que o valor de x é negativo."
            };
        }

        if (approximatelyEqual(answer, x + b)) {
            return {
                correct: false,
                type: "missing_a",
                message:
                    "Talvez você tenha esquecido de multiplicar " +
                    "o valor de x pelo coeficiente a."
            };
        }

        return {
            correct: false,
            type: "general_error",
            message:
                "O resultado ainda não está correto. " +
                "Revise a substituição de x e a ordem das operações."
        };
    }


    function analyzeRootAnswer({
        a,
        b,
        answer
    }) {

        if (
            ![a, b, answer].every(Number.isFinite) ||
            a === 0
        ) {
            return {
                correct: false,
                type: "invalid",
                message: "Verifique os valores informados."
            };
        }

        const expected = -b / a;

        if (approximatelyEqual(answer, expected)) {
            return {
                correct: true,
                type: "correct",
                message:
                    "Correto! Você encontrou o valor que torna " +
                    "a função igual a zero."
            };
        }

        if (approximatelyEqual(answer, b / a)) {
            return {
                correct: false,
                type: "sign_error",
                message:
                    "Verifique o sinal do resultado. " +
                    "Ao isolar a variável, lembre-se da relação x = -b/a."
            };
        }

        if (approximatelyEqual(answer, b)) {
            return {
                correct: false,
                type: "initial_value",
                message:
                    "Você pode ter informado o valor inicial da função. " +
                    "Precisamos descobrir quando ela será igual a zero."
            };
        }

        return {
            correct: false,
            type: "general_error",
            message:
                "Iguale a função a zero e revise o processo " +
                "de isolamento da variável."
        };
    }


    /* ==============================================
       8. FEEDBACK PEDAGÓGICO
    ============================================== */

    function getFeedback({
        correct,
        attempts = 1,
        phaseNumber
    }) {

        if (correct) {

            if (attempts === 1) {
                return {
                    title: "Precisão máxima!",
                    message:
                        "Excelente, cadete! Você acertou na primeira tentativa."
                };
            }

            return {
                title: "Progresso confirmado!",
                message:
                    "Muito bem! Você revisou seu raciocínio " +
                    "e encontrou a resposta correta."
            };
        }

        if (attempts >= 3) {
            return {
                title: "Vamos revisar juntos",
                message:
                    "Não há problema em precisar de mais tentativas. " +
                    "Consulte as explicações e as dicas disponíveis."
            };
        }

        const phase = getPhase(phaseNumber);

        return {
            title: "Ajuste necessário",
            message:
                phase?.hints[0] ??
                "Revise seu raciocínio e tente novamente."
        };
    }


    /* ==============================================
       9. RECOMENDAÇÕES DE ESTUDO
    ============================================== */

    function getRecommendations(results = []) {

        const recommendations = [];

        for (const result of results) {

            const phase = getPhase(result.phaseNumber);

            if (!phase) {
                continue;
            }

            const errors = result.errors ?? 0;
            const hints = result.hints ?? 0;

            if (errors >= 2 || hints >= 2) {

                recommendations.push({
                    phase: phase.name,

                    concepts: getPhaseConcepts(
                        result.phaseNumber
                    ).map(concept => concept.title),

                    message:
                        `Recomendo revisar os conceitos trabalhados ` +
                        `no módulo ${phase.name}.`
                });

            }
        }

        if (recommendations.length === 0) {

            recommendations.push({
                phase: null,
                concepts: [],
                message:
                    "Continue praticando com novos exercícios " +
                    "para consolidar seus conhecimentos."
            });

        }

        return recommendations;
    }


    /* ==============================================
       10. ATUALIZAÇÃO DA INTERFACE
    ============================================== */

    function speak({
        titleId,
        messageId,
        title,
        message
    }) {

        const titleElement = document.getElementById(titleId);
        const messageElement = document.getElementById(messageId);

        if (titleElement) {
            titleElement.textContent = title ?? "";
        }

        if (messageElement) {
            messageElement.textContent = message ?? "";
        }
    }


    /* ==============================================
       11. INTERFACE PÚBLICA
    ============================================== */

    return Object.freeze({

        identity: Object.freeze(identity),

        getMessage,
        getConcept,
        getPhase,
        getInstructions,
        getPhaseConcepts,

        getHint,
        resetHints,

        analyzeFunctionAnswer,
        analyzeRootAnswer,

        getFeedback,
        getRecommendations,

        speak

    });

})();
