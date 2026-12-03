# Órbita — Operação Estabilizar

Mini-jogo em português para praticar funções afins. Requer Python 3.10 ou superior. O projeto inclui Chart.js 4.4.9 e dispensa Node.js.

## Rodar no Windows

Extraia o ZIP, abra a pasta que contém main.py no VS Code e execute no PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app
```

## Rodar no Linux

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn main:app
```

Abra http://127.0.0.1:8000. A documentação interativa da API fica em /docs. O navegador guarda o identificador da missão na aba e o servidor salva o progresso em SQLite na pasta do projeto. Ao terminar, use Nova missão para sortear outro conjunto.

## Como funciona

O navegador envia entradas inteiras à FastAPI. Na caixa-preta, os coeficientes ficam ocultos até o aluno tentar uma resposta após duas sondagens distintas. Na interceptação, o elevador sobe 1 m/s e o aluno ajusta a velocidade da nave para o instante marcado. O gerador escolhe primeiro um encontro inteiro e deriva as condições iniciais. Erros permitem novas tentativas sem perder a fase.
