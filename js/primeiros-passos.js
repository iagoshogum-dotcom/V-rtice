(function(){

  // só roda na página da aula 1
  if(!document.getElementById("grafico")){
    return;
  }


  /* CONFIGURAÇÃO */
  const MODULO_ID = "primeiros-passos";
  const XP_MODULO = 50;

  const MESES_MAX = 48;        
  const MS_POR_MES = 450;     

  const CRESCIMENTO = 0.012;   
  const OSCILACAO = 0.03;      
  const CHANCE_QUEDA_INICIAL = 0.012;
  const CHANCE_QUEDA_POR_MES = 0.0012; 


  /* 2) PROGRESSO NO LOCALSTORAGE */
  const $ = (id) => document.getElementById(id);
  const usuario = localStorage.getItem("usuarioLogado");
  const chave = `progresso:${usuario || "visitante"}`;

  function carregar(){
    try{
      return JSON.parse(localStorage.getItem(chave)) || { saldo: 10000, xp: 0, concluidos: [] };
    }
    catch{
      return { saldo: 10000, xp: 0, concluidos: [] };
    }
  }

  const progresso = carregar();

  function salvar(){
    localStorage.setItem(chave, JSON.stringify(progresso));
  }

  // cada movimento de dinheiro vira uma linha do extrato (
  function registrar(descricao, valor){
    progresso.historico = progresso.historico || [];
    progresso.historico.push({ data: Date.now(), tipo: "aula", descricao, valor });
  }

  const moeda = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const pct = (m) => `${m >= 1 ? "+" : ""}${((m - 1) * 100).toFixed(1).replace(".", ",")}%`;


  /* ESTADO DA SIMULAÇAO */
  let sim = null;
  let timer = null;

  function novaSimulacao(investido){
    return {
      investido,
      mes: 0,
      mult: 1,
      valores: [1],
      resgate: null,   
      fim: null,       
    };
  }

  function tick(){
    sim.mes++;

    const chance = CHANCE_QUEDA_INICIAL + sim.mes * CHANCE_QUEDA_POR_MES;

    if(Math.random() < chance){
      const queda = 0.5 + Math.random() * 0.25;   // cai de 50% a 75%
      sim.mult *= 1 - queda;
      sim.fim = "queda";
    }
    else{
      sim.mult *= 1 + CRESCIMENTO + (Math.random() - 0.5) * OSCILACAO;

      if(sim.mes >= MESES_MAX){
        sim.fim = "tempo";
      }
    }

    sim.valores.push(sim.mult);
    atualizarPainel();
    desenhar();

    if(sim.fim){
      clearInterval(timer);
      finalizar();
    }
  }


  /*AÇOES*/
  function investir(){
    const valor = Math.floor(Number($("valor").value));

    if(!valor || valor < 100){
      $("aviso").textContent = "Invista pelo menos R$ 100.";
      return;
    }

    if(valor > progresso.saldo){
      $("aviso").textContent = "Você não tem esse saldo. Escolha um valor menor.";
      return;
    }

    $("aviso").textContent = "";
    progresso.saldo -= valor;   // o dinheiro sai da conta e vira investimento
    registrar("Aula 1: investiu na simulação", -valor);
    salvar();

    sim = novaSimulacao(valor);
    $("resultado").hidden = true;
    $("controles").classList.add("travado");
    $("investir").disabled = true;
    $("resgatar").disabled = false;
    $("saldo").textContent = moeda(progresso.saldo);

    dica("Investido! Está subindo… resgata ou espera mais um pouco?");
    atualizarPainel();
    desenhar();
    timer = setInterval(tick, MS_POR_MES);
  }

  function resgatar(){
    if(!sim || sim.resgate || sim.fim){
      return;
    }

    sim.resgate = { mes: sim.mes, mult: sim.mult };
    progresso.saldo += Math.round(sim.investido * sim.mult * 100) / 100;
    registrar("Aula 1: resgatou o investimento", Math.round(sim.investido * sim.mult * 100) / 100);
    salvar();

    $("saldo").textContent = moeda(progresso.saldo);
    $("resgatar").disabled = true;
    dica(`Resgatado no mês ${sim.mes}! Vamos ver o que teria acontecido se você esperasse…`);
    desenhar();
  }


  /* RESULTADO */
  function finalizar(){

    // quem aguentou até o fim sem resgatar recebe o valor final
    if(sim.fim === "tempo" && !sim.resgate){
      sim.resgate = { mes: sim.mes, mult: sim.mult };
      progresso.saldo += Math.round(sim.investido * sim.mult * 100) / 100;
    registrar("Aula 1: resgatou o investimento", Math.round(sim.investido * sim.mult * 100) / 100);
    }

    if(!progresso.concluidos.includes(MODULO_ID)){
      progresso.concluidos.push(MODULO_ID);
      progresso.xp += XP_MODULO;
    }

    salvar();
    $("saldo").textContent = moeda(progresso.saldo);
    $("resgatar").disabled = true;

    mostrarResultado();
  }

  function mostrarResultado(){
    const r = sim.resgate;
    const final = sim.mult;
    let titulo = "";
    let texto = "";

    if(sim.fim === "queda" && !r){
      titulo = "💥 Queda histórica!";
      texto = `O investimento despencou no mês ${sim.mes} e você não tinha resgatado. Você perdeu ${moeda(sim.investido * (1 - final))} (${pct(final)}).`;
    }
    else if(sim.fim === "queda"){
      titulo = r.mult >= 1 ? "✅ Você escapou a tempo!" : "⚠️ Você saiu, mas no prejuízo";
      texto = `Você resgatou no mês ${r.mes} com ${pct(r.mult)} (${moeda(sim.investido * r.mult)}). Depois veio uma queda de ${((1 - final / sim.valores[sim.valores.length - 2]) * 100).toFixed(0)}%: quem ficou terminou com ${pct(final)}.`;
    }
    else if(sim.resgate.mes === sim.mes && sim.resgate.mult === final && !document.body.dataset.manual){
      titulo = "🏁 Você aguentou até o fim!";
      texto = `Em ${MESES_MAX} meses sem nenhuma queda forte, o investimento terminou em ${pct(final)} (${moeda(sim.investido * final)}).`;
    }
    else{
      titulo = "📈 Resgate feito";
      texto = `Você resgatou no mês ${r.mes} com ${pct(r.mult)}. Se tivesse esperado até o fim, teria ${pct(final)}.`;
    }

    $("resTitulo").textContent = titulo;
    $("resTexto").textContent = texto;
    $("resMoral").textContent = "Lição: ninguém consegue prever o dia da queda. Por isso quem investe divide o dinheiro em vários lugares e pensa no longo prazo. É o que vamos aprender nas próximas aulas.";
    $("resultado").hidden = false;
    dica("Aula concluída! +50 XP na primeira vez. Quer tentar de novo com outra estratégia?");
  }

  function reiniciar(){
    clearInterval(timer);
    sim = null;
    $("resultado").hidden = true;
    $("controles").classList.remove("travado");
    $("investir").disabled = false;
    $("valorAtual").textContent = "—";
    $("variacao").textContent = "—";
    $("tempo").textContent = `Mês 0 de ${MESES_MAX}`;
    ajustarValor();
    desenhar();
    dica("Escolha quanto investir e tente de novo!");
  }


  /* PAINEL E GRAFICO */
  function dica(texto){
    $("dica").textContent = texto;
  }

  function atualizarPainel(){
    const atual = sim.investido * sim.mult;
    const variacao = $("variacao");

    $("valorAtual").textContent = moeda(atual);
    variacao.textContent = pct(sim.mult);
    variacao.className = sim.mult >= 1 ? "alta" : "baixa";
    $("tempo").textContent = `Mês ${sim.mes} de ${MESES_MAX}`;
  }

  const canvas = $("grafico");
  const ctx = canvas.getContext("2d");

  function desenhar(){
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const valores = sim ? sim.valores : [1];
    const margem = 14;
    const min = Math.min(...valores, 0.9) * 0.95;
    const max = Math.max(...valores, 1.1) * 1.05;

    const x = (i) => margem + (i / MESES_MAX) * (w - margem * 2);
    const y = (v) => h - margem - ((v - min) / (max - min)) * (h - margem * 2);

    // linha de base 
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(255,255,255,.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margem, y(1));
    ctx.lineTo(w - margem, y(1));
    ctx.stroke();
    ctx.setLineDash([]);

    if(!sim){
      return;
    }

    const corte = sim.resgate ? sim.resgate.mes : valores.length - 1;   // até onde o dinheiro estava investido

    function linha(de, ate, cor, tracejado){
      ctx.beginPath();
      ctx.setLineDash(tracejado ? [5, 5] : []);
      ctx.strokeStyle = cor;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.moveTo(x(de), y(valores[de]));

      for(let i = de + 1; i <= ate; i++){
        ctx.lineTo(x(i), y(valores[i]));
      }

      ctx.stroke();
      ctx.setLineDash([]);
    }

    // área sob a linha 
    ctx.beginPath();
    ctx.moveTo(x(0), y(valores[0]));
    for(let i = 1; i <= corte; i++){
      ctx.lineTo(x(i), y(valores[i]));
    }
    ctx.lineTo(x(corte), h - margem);
    ctx.lineTo(x(0), h - margem);
    ctx.closePath();
    const degrade = ctx.createLinearGradient(0, 0, 0, h);
    degrade.addColorStop(0, "rgba(46, 204, 143, .30)");
    degrade.addColorStop(1, "rgba(46, 204, 143, 0)");
    ctx.fillStyle = degrade;
    ctx.fill();

    const corPrincipal = sim.fim === "queda" && !sim.resgate ? "#ef4444" : "#2ecc8f";
    linha(0, corte, corPrincipal, false);

    // depois do resgate
    if(sim.resgate && corte < valores.length - 1){
      linha(corte, valores.length - 1, sim.fim === "queda" ? "#ef4444" : "#c26bd6", true);
    }

    // marca do resgate
    if(sim.resgate){
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x(corte), y(valores[corte]), 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }


  /* EVENTOS */
  function ajustarValor(){
    const max = Math.floor(progresso.saldo / 100) * 100;

    $("valor").max = max;
    $("valor").value = Math.min(1000, max) || "";
    $("saldo").textContent = moeda(progresso.saldo);

    if(progresso.saldo < 100){
      $("aviso").textContent = "Você ficou sem saldo. Volte à trilha e use “Reiniciar saldo e progresso” para treinar de novo.";
      $("investir").disabled = true;
    }
    else{
      $("aviso").textContent = "";
    }
  }

  $("investir").addEventListener("click", investir);
  $("resgatar").addEventListener("click", () => { document.body.dataset.manual = "1"; resgatar(); });
  $("novo").addEventListener("click", () => { delete document.body.dataset.manual; reiniciar(); });

  document.querySelectorAll(".rapidos button").forEach((b) => {
    b.addEventListener("click", () => {
      const valor = Math.floor(progresso.saldo * Number(b.dataset.pct) / 100 / 100) * 100;
      $("valor").value = Math.max(valor, 100);
    });
  });

  window.addEventListener("resize", desenhar);

  ajustarValor();
  desenhar();

})();