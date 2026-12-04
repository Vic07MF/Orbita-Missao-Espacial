from pathlib import Path
from random import choice, randint
from secrets import token_urlsafe
import json
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, StrictInt

ROOT = Path(__file__).resolve().parent
app = FastAPI(title="Órbita • Controle de missão")


def database():
    conn = sqlite3.connect(ROOT / "missoes.sqlite3")

    conn.execute("""
        CREATE TABLE IF NOT EXISTS missions (
            id TEXT PRIMARY KEY,
            data TEXT NOT NULL
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS performance_history (
            mission_id TEXT PRIMARY KEY,
            player_id TEXT NOT NULL,
            completed_at TEXT NOT NULL,
            score INTEGER NOT NULL,
            data TEXT NOT NULL
        )
    """)

    conn.execute("""
        CREATE INDEX IF NOT EXISTS idx_history_player
        ON performance_history (player_id, completed_at)
    """)

    return conn


def phase(n):
    slopes = [-3, -2, -1, 1, 2, 3]
    if n == 1:
        return dict(a=choice(slopes), b=randint(1, 5), xs=[-2, 0, 2], points=[])
    if n == 2:
        rate = randint(2, 6)
        return dict(a=-rate, b=rate * randint(4, 12))
    if n == 3:
        return dict(a=choice(slopes), b=randint(4, 8), points=[])
    if n == 4:
        speed, t, offset = randint(2, 5), randint(3, 8), randint(1, 4)
        return dict(speed=speed, t=t, offset=offset, height=(speed-1)*t+offset)
    return {}


def public(m):
    data = m["data"].copy()
    if m["n"] == 3:
        del data["a"], data["b"]
    return dict(n=m["n"], solved=m["solved"], data=data)


@app.post("/api/missions")
def create():
    key = token_urlsafe(18)
    m = dict(n=1, solved=False, data=phase(1))
    with database() as conn:
        conn.execute("INSERT INTO missions VALUES (?,?)", (key, json.dumps(m)))
    return dict(id=key, **public(m))


class Action(BaseModel):
    n: StrictInt
    action: str
    values: list[StrictInt] = []


def evaluate(m, v):
    n, d = m["n"], m["data"]
    if n == 1:
        x = d["xs"][len(d["points"])]
        y = d["a"]*x + d["b"]
        if v[0] == y:
            d["points"].append([x, y])
            return len(d["points"]) == 3, f"Ponto ({x}, {y}) confirmado."
        if v[0] == -y:
            return False, "Confira o sinal do resultado."
        if v[0] == d["a"]*x:
            return False, "Você calculou a·x. Falta somar b."
        return False, f"Substitua x por ({x}). Faça a multiplicação antes da soma."
    if n == 2:
        if d["a"]*v[0]+d["b"] == 0:
            return True, "Vazamento isolado. Nesse instante, o volume chega a zero."
        if v[0] < 0:
            return False, "Confira o sinal. Ao isolar o tempo, t = −b/a."
        return False, f"Com esse tempo, a fórmula dá {d['a']*v[0]+d['b']} L. Procure o instante em que ela dá 0 L."
    if n == 3:
        a, b = v
        if [a,b] == [d["a"],d["b"]]:
            return True, "Função recuperada. Inclinação e intercepto conferem."
        if [b,a] == [d["a"],d["b"]]:
            return False, "Você inverteu a e b. A saída em x = 0 corresponde a b."
        if a == -d["a"]:
            return False, "Confira o sinal de a. Observe se a saída cresce ou diminui quando x aumenta."
        return False, ("As retas são paralelas. Ajuste b usando a saída em x = 0." if a == d["a"] else "Calcule a = (y₂ − y₁)/(x₂ − x₁) com duas leituras diferentes.")
    speed, height = v
    if speed == d["speed"] and height == d["speed"]*d["t"]+d["offset"]:
        return True, "Acoplamento confirmado. Nave e elevador chegaram juntos."
    if speed == 1:
        return False, "As trajetórias estão paralelas. O elevador sobe 1 m/s. Ajuste a velocidade da nave."
    if speed != d["speed"]:
        return False, "Calcule a altura do elevador no instante marcado. Subtraia a altura inicial da nave e divida pelo tempo."
    return False, "A velocidade está certa. Substitua o tempo na equação do elevador para obter a altura."


@app.post("/api/missions/{key}")
def update(key: str, req: Action):
    with database() as conn:
        conn.execute("BEGIN IMMEDIATE")
        row = conn.execute("SELECT data FROM missions WHERE id=?", (key,)).fetchone()
        if not row:
            raise HTTPException(404, "Missão desconhecida.")
        m = json.loads(row[0])
        extra = {}
        if req.action == "status":
            return public(m)
        if req.n != m["n"]:
            raise HTTPException(409, "A fase já mudou. Atualize o painel.")
        d, v = m["data"], req.values
        if req.action == "next" and m["solved"] and m["n"] < 5:
            m["n"] += 1
            m.update(solved=False, data=phase(m["n"]))
        elif req.action == "probe" and m["n"] == 3 and not m["solved"] and len(v)==1 and abs(v[0])<=10:
            point = [v[0], d["a"]*v[0]+d["b"]]
            if point not in d["points"]:
                d["points"].append(point)
            extra["message"] = f"Entrada {point[0]} → saída {point[1]}."
        elif req.action == "answer" and not m["solved"] and m["n"]<=4 and len(v)==(1 if m["n"]<3 else 2) and all(abs(i)<=1000 for i in v):
            if m["n"] == 3 and len(d["points"])<2:
                extra["message"]="Injete dois valores diferentes para comparar as saídas."
            else:
                m["solved"], extra["message"] = evaluate(m,v)
                if m["n"]==3:
                    extra["comparison"]=[d["a"],d["b"],*v]
        else:
            raise HTTPException(422, "Comando indisponível ou valor fora do intervalo.")
        conn.execute("UPDATE missions SET data=? WHERE id=?", (json.dumps(m),key))
    return {**public(m), **extra}


# ==================================================
# HISTÓRICO DE DESEMPENHO
# ==================================================

class PerformanceRecord(BaseModel):
    player_id: str
    mission_id: str
    performance: dict
    assessments: dict


@app.post("/api/history")
def save_history(record: PerformanceRecord):

    summary = record.performance
    assessments = record.assessments

    if summary.get("id") != record.mission_id:
        raise HTTPException(422, "Missão incompatível.")

    if not summary.get("completed"):
        raise HTTPException(422, "Missão não concluída.")

    if not assessments.get("final"):
        raise HTTPException(422, "Avaliação final pendente.")

    score = summary.get("score")

    if type(score) is not int or not 0 <= score <= 1000:
        raise HTTPException(422, "Pontuação inválida.")

    if not record.player_id or len(record.player_id) > 100:
        raise HTTPException(422, "Identificador inválido.")

    with database() as conn:

        row = conn.execute(
            "SELECT data FROM missions WHERE id = ?",
            (record.mission_id,)
        ).fetchone()

        if not row:
            raise HTTPException(404, "Missão não encontrada.")

        mission = json.loads(row[0])

        completed = (
            mission["n"] == 5
            or (
                mission["n"] == 4
                and mission["solved"]
            )
        )

        if not completed:
            raise HTTPException(422, "Missão ainda em andamento.")

        payload = {
            "performance": summary,
            "assessments": assessments
        }

        conn.execute("""
            INSERT OR IGNORE INTO performance_history (
                mission_id,
                player_id,
                completed_at,
                score,
                data
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            record.mission_id,
            record.player_id,
            summary["completedAt"],
            score,
            json.dumps(payload, ensure_ascii=False)
        ))

    return {"saved": True}


@app.get("/api/history/{player_id}")
def get_history(player_id: str):

    with database() as conn:

        rows = conn.execute("""
            SELECT data
            FROM performance_history
            WHERE player_id = ?
            ORDER BY completed_at DESC
        """, (player_id,)).fetchall()

    return {
        "records": [
            json.loads(row[0])
            for row in rows
        ]
    }


app.mount("/", StaticFiles(directory=ROOT/"static", html=True), name="painel")
