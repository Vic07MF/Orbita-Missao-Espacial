# 🪐 ÓRBITA — Operação Estabilizar

> Explore o espaço, domine a matemática e estabilize a estação orbital.

## Sobre o projeto

O ÓRBITA é um objeto de aprendizagem digital e interativo voltado ao ensino de funções do primeiro grau, desenvolvido no contexto acadêmico do curso de Inteligência Artificial da Fatec.

O projeto utiliza uma narrativa espacial na qual o estudante assume a responsabilidade de recuperar os sistemas de uma estação orbital. Para concluir a operação, é necessário aplicar conhecimentos matemáticos na resolução de desafios contextualizados.

A proposta combina gamificação, aprendizagem baseada em problemas, experimentação interativa e acompanhamento individual de desempenho.

## 🎥 Demonstração do sistema

Confira a apresentação completa do ÓRBITA, incluindo
suas funcionalidades, arquitetura e proposta pedagógica.

[![Demonstração do ÓRBITA](https://youtu.be/0TnmfR6MBMw)

[Assistir à apresentação completa no YouTube](https://www.youtube.com/watch?v=ID_DO_VIDEO)

## Objetivos pedagógicos

- Compreender o conceito de função.
- Relacionar valores de entrada e saída.
- Calcular valores de funções do primeiro grau.
- Identificar os coeficientes angular e linear.
- Interpretar gráficos cartesianos.
- Compreender funções crescentes e decrescentes.
- Determinar a raiz de uma função.
- Reconstruir funções a partir de medições.
- Compreender a interseção entre funções.

## Público-alvo

Estudantes dos anos finais do Ensino Fundamental e do Ensino Médio que estejam iniciando ou revisando o estudo de funções do primeiro grau.

## Jornada de aprendizagem

O sistema organiza a experiência educacional nas seguintes etapas:

1. Central de Comando.
2. Avaliação diagnóstica.
3. Briefing da operação.
4. Treinamento matemático interativo.
5. Missão composta por quatro desafios.
6. Avaliação final.
7. Relatório individual de aprendizagem.
8. Histórico de desempenho.

## Módulos da missão

| Módulo | Desafio | Conteúdo matemático |
|---|---|---|
| Reator | Estabilizar o sistema energético | Cálculo de funções e construção de gráficos |
| Oxigênio | Determinar o tempo de esgotamento do reservatório | Raiz da função e comportamento decrescente |
| Caixa-preta | Descobrir a função desconhecida de um equipamento | Coeficientes angular e linear |
| Interceptação | Calcular o encontro entre dois objetos | Interseção de funções |

Os desafios utilizam valores gerados dinamicamente, permitindo que o estudante pratique novamente com diferentes problemas.

## ORBI — Orientadora virtual

A ORBI é uma assistente pedagógica integrada ao ambiente de aprendizagem.

Suas funcionalidades incluem:

- Instruções contextualizadas.
- Explicações de conceitos matemáticos.
- Dicas progressivas.
- Feedback sobre respostas.
- Resoluções comentadas.
- Recomendações de estudo baseadas no desempenho.

A assistente utiliza regras programadas e respostas contextualizadas, sem depender de modelos generativos ou APIs externas de inteligência artificial.

## Sistema de pontuação

Cada módulo possui uma pontuação máxima de 250 pontos, totalizando 1.000 pontos por missão.

| Critério | Pontuação |
|---|---:|
| Conclusão do módulo | 150 pontos |
| Bônus de desempenho | Até 100 pontos |
| Resposta incorreta | −10 pontos do bônus |
| Dica utilizada | −5 pontos do bônus |
| Consulta de instruções e conceitos | Sem penalidade |

O bônus não assume valores negativos.

A pontuação busca incentivar a autonomia sem impedir que o estudante utilize os recursos de apoio pedagógico.

## Avaliação de aprendizagem

O sistema apresenta duas avaliações:

- **Diagnóstica:** identifica os conhecimentos iniciais do estudante.
- **Final:** verifica o desempenho após a realização dos desafios.

As avaliações possuem questões diferentes que abordam conceitos matemáticos equivalentes.

A comparação dos resultados permite observar a variação de desempenho em pontos percentuais. Essa comparação constitui um indicador educacional, não uma comprovação isolada da aprendizagem.

## Relatório e histórico de desempenho

Ao concluir a missão, o estudante recebe um relatório contendo:

- Pontuação total.
- Quantidade de acertos e erros.
- Precisão das respostas.
- Dicas utilizadas.
- Tempo de conclusão.
- Desempenho por módulo.
- Comparação entre avaliações.
- Recomendações pedagógicas.

Os resultados são armazenados em um banco SQLite, permitindo consultar missões anteriores, acompanhar a evolução da pontuação e comparar partidas.

Não é necessário realizar cadastro. O histórico é associado a um identificador persistente do navegador.

## Tecnologias utilizadas

| Tecnologia | Responsabilidade |
|---|---|
| Python | Lógica do servidor |
| FastAPI | API e comunicação com o front-end |
| SQLite | Persistência de dados |
| HTML5 | Estrutura da interface |
| CSS3 | Estilização e responsividade |
| JavaScript | Interatividade e gerenciamento da experiência |
| Chart.js | Visualização de funções e desempenho |
| Canvas API | Representações e animações espaciais |

## Arquitetura

O projeto utiliza uma arquitetura cliente-servidor.

O front-end é responsável pela interface, pelas interações pedagógicas, pelas visualizações e pelo acompanhamento do desempenho.

O back-end é responsável pela geração dos desafios, validação das respostas, gerenciamento das missões e persistência do histórico.

## Organização do projeto

    orbital/
    ├── main.py
    ├── requirements.txt
    ├── README.md
    ├── .gitignore
    └── static/
        ├── index.html
        ├── style.css
        ├── game.js
        ├── scene.js
        ├── orbi.js
        ├── onboarding.js
        ├── training.js
        ├── education.js
        ├── modules.js
        ├── performance.js
        ├── assessment.js
        ├── reports.js
        ├── history.js
        ├── polish.js
        ├── chart.umd.min.js
        └── Chart-LICENSE.md

## Como executar

### 1. Clonar o repositório

    git clone https://github.com/Vic07MF/Orbita-Missao-Espacial.git
    cd Orbita-Missao-Espacial

### 2. Criar um ambiente virtual

    python -m venv .venv

### 3. Ativar o ambiente virtual

Windows:

    .venv\Scripts\activate

Linux ou macOS:

    source .venv/bin/activate

### 4. Instalar as dependências

    pip install -r requirements.txt

### 5. Executar o servidor

    python -m uvicorn main:app --reload

### 6. Acessar o sistema

Abra o navegador no endereço:

http://127.0.0.1:8000

O banco de dados é criado automaticamente durante a utilização do sistema.

## Privacidade e limitações

- O sistema não exige identificação nominal.
- O histórico depende do identificador armazenado no navegador.
- As métricas de desempenho são calculadas no cliente.
- As avaliações possuem um conjunto fixo de questões.
- Os desafios apresentam variações de valores, não necessariamente de dificuldade equivalente.
- O sistema foi desenvolvido como um recurso educacional complementar.

## Trabalhos futuros

- Níveis progressivos de dificuldade.
- Ampliação do banco de questões.
- Adaptação dos desafios ao desempenho do estudante.
- Dashboard pedagógico para professores.
- Estudos de usabilidade e eficácia educacional com estudantes.

## Contexto acadêmico

Projeto desenvolvido como objeto de aprendizagem para o ensino de funções do primeiro grau.

Fatec Rio Claro — Inteligência Artificial, 2026.

---

**ÓRBITA — Operação Estabilizar**

Aprender matemática também pode ser uma missão espacial.
