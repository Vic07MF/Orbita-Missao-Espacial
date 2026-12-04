const $=s=>document.querySelector(s);
const names=['Reator','Tanque de oxigênio','Caixa-preta','Interceptação'];
let state,key,chart,comparison,busy=false;
const eq=(a,b,x='x')=>(a===1?'':a===-1?'−':String(a))+x+(b<0?' − ':' + ')+Math.abs(b);
async function post(url,body){
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!response.ok){const err=new Error('Falha no comando. Atualize a página para retomar.');err.status=response.status;throw err}
  return response.json();
}
async function start(fresh = false) {

    if (window.Education) {
        Education.reset();
    }

    key = sessionStorage.getItem("orbita-mission");

    if (key && !fresh) {
        try {
            state = await post(
                "/api/missions/" + key,
                { n: 0, action: "status" }
            );
        } catch (e) {
            if (e.status !== 404) throw e;
            key = null;
        }
    }

    if (!key || fresh) {
        state = await post("/api/missions", {});
        key = state.id;
        sessionStorage.setItem("orbita-mission", key);
    }

    comparison = null;

    if (window.PerformanceTracker) {
        PerformanceTracker.startMission(
            key,
            state,
            fresh
        );
    }

    render();

}
function fields(labels,button,probe=false){
  return labels.map((label,i)=>'<label>'+label+'<input aria-label="'+label+'" name="v'+i+'" type="number" step="1" min="'+(probe?-10:-1000)+'" max="'+(probe?10:1000)+'" required></label>').join('')+'<button>'+button+'</button>';
}
function drawPlot(){
  if(chart)chart.destroy();
  const {n,data:d,solved}=state,sets=[];
  function add(label,data,color,line=false,dash=[]){
    sets.push({label,data:data.map(([x,y])=>({x,y})),showLine:line,borderColor:color,backgroundColor:color,borderWidth:2,pointRadius:line?0:5,borderDash:dash});
  }
  let x0=-3,x1=3,y0=-5,y1=5;
  const mint='#79dfcd',gold='#ffc568',pink='#f295ba';
  if(n===1){y0=Math.min(-1,d.b-3*Math.abs(d.a));y1=d.b+3*Math.abs(d.a);
    if(solved)add('Reta',[[-3,d.b-3*d.a],[3,d.b+3*d.a]],mint,true);
    add('Pontos confirmados',d.points,gold)}
  if(n===2){x0=0;x1=Math.ceil(d.b/Math.abs(d.a)*1.3);y0=0;y1=d.b+2;
    add('Oxigênio',[[0,d.b],[-d.b/d.a,0]],mint,true);
    if(solved)add('Tanque vazio',[[-d.b/d.a,0]],gold)}
  if(n===3){x0=Math.min(-3,...d.points.map(p=>p[0]));x1=Math.max(3,...d.points.map(p=>p[0]));
    if(comparison){const [a,b,c,e]=comparison;add('Correta',[[x0,a*x0+b],[x1,a*x1+b]],mint,true);
    add('Sua reta',[[x0,c*x0+e],[x1,c*x1+e]],pink,true,[7,4])}add('Leituras',d.points,gold)}
  if(n===4){x0=0;x1=d.t+2;y0=0;y1=d.height+x1+3;
    add('Elevador',[[0,d.height],[x1,d.height+x1]],mint,true);
    const input=$('#answer input'),speed=solved?d.speed:(input&&input.value!==''?Number(input.value):null);
    if(Number.isFinite(speed))add('Nave',[[0,d.offset],[x1,d.offset+speed*x1]],gold,true);
    add('Encontro',[[d.t,d.height+d.t]],pink)}
  const axis=(name,mi,ma)=>({type:'linear',suggestedMin:mi,suggestedMax:ma,title:{display:true,text:name,color:'#b5c7d8'},grid:{color:c=>c.tick.value===0?'#6c829a':'#253448'},ticks:{color:'#b9c9d9',maxTicksLimit:8}});
  chart=new Chart($('#plot'),{type:'scatter',data:{datasets:sets},options:{animation:false,responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#d8e5ee',boxWidth:14}}},scales:{x:axis(n===2?'Tempo (min)':n===4?'Tempo (s)':'x',x0,x1),y:axis(n===2?'Volume (L)':n===4?'Altura (m)':'y',y0,y1)}}});
}

function render(){
  const {n,data:d,solved}=state;telemetry=state;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)paint(0);
  $('nav').innerHTML=names.map((s,i)=>'<div class="'+(i+1<n||i+1===n&&solved?'done':i+1===n?'active':'')+'">'+(i+1)+' · '+s+'</div>').join('');
  $('#progress').textContent=(Math.min(n-1+(solved?1:0),4))+' / 4 módulos estáveis';
  $('#title').textContent=names[n-1]||'Base estabilizada';$('#sceneTitle').textContent=n===5?'Estação operacional':'Telemetria do módulo';
  $('#step').textContent=n===5?'MISSÃO CONCLUÍDA':'FASE 0'+n+' / 04';
  let brief='',formula='',form='';$('#probe').innerHTML='';$('#reads').textContent='';
  if(n===1){brief='Calibre o reator calculando a saída para cada entrada. Os três pontos acesos revelam a reta.';
    formula='f(x) = '+eq(d.a,d.b);if(!solved)form=fields(['y para x = '+d.xs[d.points.length]],'Acender ponto');
    $('#reads').textContent='Pontos calibrados · '+d.points.length+'/3'}
  if(n===2){brief='O tanque contém '+d.b+' litros e perde '+(-d.a)+' litros por minuto. Programe a trava para o instante em que o volume chega a zero.';formula='V(t) = '+eq(d.a,d.b,'t');form=fields(['Tempo (min)'],'Programar trava')}
  if(n===3){brief='Injete pelo menos dois valores diferentes de x, entre −10 e 10. Use as saídas para reconstruir a função.';formula='f(x) = ax + b';
    if(!solved)$('#probe').innerHTML=fields(['Entrada x'],'Injetar',true);
    $('#reads').textContent=d.points.map(p=>'('+p.join(', ')+')').join(' · ');form=fields(['Coeficiente a','Coeficiente b'],'Validar função')}
  if(n===4){brief='O encontro está marcado para t = '+d.t+' s. Ajuste a velocidade v da nave e informe a altura em que as duas trajetórias se cruzam.';
    formula='Elevador: E(t) = '+eq(1,d.height,'t')+' m\nNave: N(t) = vt + '+d.offset+' m';form=fields(['v (m/s)','Altura (m)'],'Acoplar nave')}
  if(n===5){brief='Reator calibrado, oxigênio protegido, função recuperada e nave acoplada. A estação voltou a operar.'}
  $('#brief').textContent=brief;$('#formula').textContent=formula;$('#answer').innerHTML=solved?'':form;
  $('#unit').textContent=n===2?'TEMPO × VOLUME':n===4?'TEMPO × ALTURA':'EIXOS X / Y';
  $('#feedback').textContent=state.message||(solved?'Módulo estabilizado.':'');
  $('#next').hidden=!solved&&n!==5;$('#next').textContent=n===5?'Nova missão':n===4?'Concluir missão':'Próxima fase';
  $('.plot').hidden=n===5;if(n<5)drawPlot();else $('#unit').textContent='CONCLUÍDO';
  if (window.Education) {
      Education.render(state);
  }

  if (window.Modules) {
      Modules.render(state);
  }
}

async function send(action, values = []) {

    if (busy || !state) {
        return;
    }

    busy = true;

    try {

        /* ======================================
           INICIAR NOVA MISSÃO
        ====================================== */

        if (state.n === 5) {

            await start(true);

            document.dispatchEvent(

                new CustomEvent("orbita:mission-restart", {

                    detail: {
                        startedAt: new Date().toISOString()
                    }

                })

            );

            return;

        }


        /* ======================================
           PRESERVAR ESTADO ANTERIOR
        ====================================== */

        const previous = structuredClone(state);

        const previousPhase = previous.n;


        /* ======================================
           COMUNICAÇÃO COM O BACK-END
        ====================================== */

        state = await post(

            "/api/missions/" + key,

            {
                action,
                values,
                n: previousPhase
            }

        );


        comparison = state.comparison || (
            previousPhase === state.n
                ? comparison
                : null
        );


        /* ======================================
           ATUALIZAR INTERFACE
        ====================================== */

        render();


        /* ======================================
           ANALISAR RESPOSTA DO ALUNO
        ====================================== */

        if (
            action === "answer" &&
            window.Education
        ) {

            Education.processAnswer(
                previous,
                state,
                values
            );

        }


        /* ======================================
           REGISTRAR MEDIÇÕES DA CAIXA-PRETA
        ====================================== */

        if (
            action === "probe" &&
            previousPhase === 3 &&
            state.n === 3
        ) {

            const newMeasurement =
                state.data.points.length >
                previous.data.points.length;

            if (newMeasurement) {

                const point =
                    state.data.points.at(-1);

                document.dispatchEvent(

                    new CustomEvent(
                        "orbita:measurement",

                        {
                            detail: {
                                phaseNumber: 3,
                                x: point[0],
                                y: point[1]
                            }
                        }

                    )

                );

            }

        }


        /* ======================================
           CONCLUSÃO DE UM MÓDULO
        ====================================== */

        if (
            !previous.solved &&
            state.solved &&
            previousPhase === state.n
        ) {

            document.dispatchEvent(

                new CustomEvent(
                    "orbita:phase-completed",

                    {
                        detail: {
                            phaseNumber: state.n,
                            completedAt:
                                new Date().toISOString()
                        }
                    }

                )

            );

        }


        /* ======================================
           MUDANÇA DE FASE
        ====================================== */

        if (previousPhase !== state.n) {

            document.dispatchEvent(

                new CustomEvent(
                    "orbita:phase-changed",

                    {
                        detail: {
                            previous: previousPhase,
                            current: state.n
                        }
                    }

                )

            );

        }


        /* ======================================
           CONCLUSÃO DA MISSÃO
        ====================================== */

        if (
            previousPhase !== 5 &&
            state.n === 5
        ) {

            document.dispatchEvent(

                new CustomEvent(
                    "orbita:mission-completed",

                    {
                        detail: {
                            completedAt:
                                new Date().toISOString()
                        }
                    }

                )

            );

        }

    } catch (error) {

        $("#feedback").textContent =
            error.message;

        console.error(
            "[ÓRBITA] Erro durante a operação:",
            error
        );

    } finally {

        busy = false;

    }

}


/* ==================================================
   EVENTOS DOS FORMULÁRIOS
================================================== */

for (const id of ["probe", "answer"]) {

    $("#" + id).onsubmit = event => {

        event.preventDefault();

        if (!state || busy) {
            return;
        }

        const values = Array.from(
            new FormData(event.target).values(),
            Number
        );

        send(id, values);

    };

}


/* ==================================================
   ATUALIZAÇÃO INTERATIVA DO GRÁFICO
================================================== */

$("#answer").oninput = () => {

    if (state?.n === 4 && !busy) {

        drawPlot();

    }

};


/* ==================================================
   AVANÇO ENTRE FASES
================================================== */

$("#next").onclick = () => {

    if (!state || busy) {
        return;
    }

    send("next");

};


/* ==================================================
   INICIALIZAÇÃO CONTROLADA DA MISSÃO
================================================== */

let gameInitialized = false;
let gameInitializing = false;


async function initializeGame() {

    if (gameInitialized || gameInitializing) {
        return;
    }

    gameInitializing = true;

    $("#feedback").textContent =
        "Estabelecendo conexão com a estação orbital...";

    try {

        await start();

        gameInitialized = true;

        console.info(
            "[ÓRBITA] Missão inicializada com sucesso."
        );

    } catch (error) {

        $("#feedback").textContent =
            error.message;

        console.error(
            "[ÓRBITA] Falha ao inicializar a missão:",
            error
        );

        if (window.Onboarding) {
            Onboarding.resetMissionState();
        }

    } finally {

        gameInitializing = false;

    }

}


/* ==================================================
   INTEGRAÇÃO COM O ONBOARDING
================================================== */

document.addEventListener(
    "orbita:mission-start",
    initializeGame
);

