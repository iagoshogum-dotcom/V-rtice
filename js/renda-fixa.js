(function(){

  const $ = (id) => document.getElementById(id);

  if(!$("simular")){
    return;
  }

  const P = window.Progresso;
  const MODULO_ID = "renda-fixa";
  const XP_MODULO = 50;
  const DURACAO_ANIMACAO = 2800;

  const moeda = (v) => P.moeda(v);
  const mensal = (taxaAno) => Math.pow(1 + taxaAno / 100, 1 / 12) - 1;   

  // imposto de renda da renda fixa (tabela regressiva), conforme o tempo investido
  function aliquota(meses){
    const dias = meses * 30;

    if(dias <= 180){
      return 0.225;
    }
    if(dias <= 360){
      return 0.20;
    }
    if(dias <= 720){
      return 0.175;
    }

    return 0.15;
  }


  /* cálculo mês a mês */
  function calcular(valor, meses, selic, pctCdi, inflacao){
    const cdi = selic - 0.10;                                  // o CDI anda ~0,10 abaixo da Selic
    const iCdb = mensal(cdi * pctCdi / 100);
    const iTes = mensal(selic);
    const iPoup = selic > 8.5 ? 0.005 : 0.7 * mensal(selic);   // regra da poupança
    const iInfl = mensal(inflacao);

    const poupanca = [valor];
    const cdb = [valor];
    const tesouro = [valor];
    const inflacaoSerie = [valor];

    // renda fixa: o imposto incide só sobre o lucro, e a alíquota cai com o prazo
    const liquido = (i, m) => valor + valor * (Math.pow(1 + i, m) - 1) * (1 - aliquota(m));

    for(let m = 1; m <= meses; m++){
      poupanca.push(valor * Math.pow(1 + iPoup, m));
      cdb.push(liquido(iCdb, m));
      tesouro.push(liquido(iTes, m));
      inflacaoSerie.push(valor * Math.pow(1 + iInfl, m));
    }

    return { meses, poupanca, cdb, tesouro, inflacao: inflacaoSerie };
  }


  /*  gráfico animado  */
  const canvas = $("grafico");
  const ctx = canvas.getContext("2d");
  let dados = null;
  let animacao = null;

  function desenhar(progresso){
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if(!dados){
      return;
    }

    const margemX = 14;
    const margemTopo = 14;
    const margemBase = 26;
    const todos = [...dados.poupanca, ...dados.cdb, ...dados.tesouro, ...dados.inflacao];
    const min = Math.min(...todos) * 0.99;
    const max = Math.max(...todos) * 1.01;
    const ate = Math.floor(dados.meses * progresso);

    const x = (m) => margemX + m / dados.meses * (w - margemX * 2);
    const y = (v) => h - margemBase - (v - min) / (max - min || 1) * (h - margemBase - margemTopo);

    ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.font = "12px Inter, sans-serif";
    ctx.fillText("Mês 0", margemX, h - 8);
    ctx.textAlign = "right";
    ctx.fillText(`Mês ${dados.meses}`, w - margemX, h - 8);
    ctx.textAlign = "left";

    function linha(serie, cor, tracejada){
      ctx.beginPath();
      ctx.setLineDash(tracejada ? [6, 6] : []);
      ctx.strokeStyle = cor;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.moveTo(x(0), y(serie[0]));

      for(let m = 1; m <= ate; m++){
        ctx.lineTo(x(m), y(serie[m]));
      }

      ctx.stroke();
      ctx.setLineDash([]);
    }

    linha(dados.inflacao, "#9ca3af", true);
    linha(dados.poupanca, "#fbbf24", false);
    linha(dados.tesouro, "#c26bd6", false);
    linha(dados.cdb, "#2ecc8f", false);
  }

  function animar(){
    cancelAnimationFrame(animacao);
    const inicio = performance.now();

    function passo(agora){
      const p = Math.min((agora - inicio) / DURACAO_ANIMACAO, 1);
      desenhar(p);

      if(p < 1){
        animacao = requestAnimationFrame(passo);
      }
      else{
        terminou();
      }
    }

    animacao = requestAnimationFrame(passo);
  }


  /* resultados e pergunta  */
  function terminou(){
    const m = dados.meses;
    const poup = dados.poupanca[m];
    const cdb = dados.cdb[m];
    const tes = dados.tesouro[m];
    const infl = dados.inflacao[m];
    const valor = dados.poupanca[0];

    $("mPoup").textContent = moeda(poup);
    $("mCdb").textContent = moeda(cdb);
    $("mTes").textContent = moeda(tes);

    const melhor = Math.max(poup, cdb, tes);
    const nome = melhor === cdb ? "o CDB" : melhor === tes ? "o Tesouro Selic" : "a poupança";
    const ganhouInflacao = (v) => v > infl ? "ganhou" : "perdeu para";

    $("resumo").textContent =
      `Em ${m} meses, ${nome} rendeu mais: ${moeda(melhor - valor)} de lucro já com imposto. ` +
      `A poupança ${ganhouInflacao(poup)} a inflação, o CDB ${ganhouInflacao(cdb)} e o Tesouro Selic ${ganhouInflacao(tes)}.`;

    $("dica").textContent = `Com esses números, ${nome} ficou na frente. Compare de novo mudando o prazo!`;
    $("quiz").hidden = P.dados.concluidos.includes(MODULO_ID);
  }

  function simular(){
    const valor = Number($("valor").value);
    const meses = Math.floor(Number($("meses").value));
    const selic = Number($("selic").value);
    const pct = Number($("pct").value);
    const infl = Number($("infl").value);

    if(!(valor >= 100)){
      $("aviso").textContent = "Guarde pelo menos R$ 100 para simular.";
      return;
    }

    if(!(meses >= 1 && meses <= 60) || !(selic >= 1 && selic <= 30) || !(pct >= 50 && pct <= 150) || !(infl >= 0 && infl <= 30)){
      $("aviso").textContent = "Use prazo de 1 a 60 meses, Selic de 1% a 30%, CDB de 50% a 150% do CDI e inflação de 0% a 30%.";
      return;
    }

    $("aviso").textContent = "";
    $("quiz").hidden = true;
    $("resumo").textContent = "";
    $("dica").textContent = "Olha quem vai na frente…";
    dados = calcular(valor, meses, selic, pct, infl);
    animar();
  }

  function concluir(){
    if(!P.dados.concluidos.includes(MODULO_ID)){
      P.dados.concluidos.push(MODULO_ID);
      P.dados.xp += XP_MODULO;
      P.salvar();
    }

    $("quiz").hidden = true;
    $("resultado").hidden = false;
    $("dica").textContent = "Aula concluída! +50 XP. Vamos para a próxima?";
  }

  $("simular").addEventListener("click", simular);

  $("quiz").addEventListener("click", (e) => {
    const botao = e.target.closest("button[data-r]");

    if(!botao){
      return;
    }

    if(botao.dataset.r === "b"){
      $("feedback").textContent = "Isso! A poupança tem uma regra fixa e baixa, enquanto a renda fixa sobe junto com a Selic.";
      concluir();
    }
    else{
      $("feedback").textContent = "Quase! Pense no que muda no rendimento quando a Selic sobe.";
    }
  });

  window.addEventListener("resize", () => desenhar(1));

  if(P.dados.concluidos.includes(MODULO_ID)){
    $("dica").textContent = "Você já concluiu esta aula, mas pode comparar quantas vezes quiser!";
  }

})();