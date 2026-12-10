(function(){

  const $ = (id) => document.getElementById(id);

  if(!$("simular")){
    return;
  }

  const P = window.Progresso;
  const MODULO_ID = "juros-compostos";
  const XP_MODULO = 50;
  const DURACAO_ANIMACAO = 2800;


  /* ---------- cálculo mês a mês ---------- */
  function calcular(inicial, aporte, taxaAno, anos){
    const meses = anos * 12;
    const i = Math.pow(1 + taxaAno / 100, 1 / 12) - 1;   // taxa mensal equivalente

    const parado = [inicial];
    const simples = [inicial];
    const composto = [inicial];

    let colocado = inicial;
    let jurosSimples = 0;
    let saldo = inicial;

    for(let m = 1; m <= meses; m++){


      // simples: rende só sobre o que foi colocado, e os juros não rendem de novo
      jurosSimples += i * colocado;

      // composto: rende sobre tudo, inclusive os juros anteriores
      saldo = saldo * (1 + i) + aporte;

      colocado += aporte;
      parado.push(colocado);
      simples.push(colocado + jurosSimples);
      composto.push(saldo);
    }

    return { meses, parado, simples, composto };
  }


  /* gráfico animado */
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
    const max = Math.max(...dados.composto) * 1.05;
    const ate = Math.floor(dados.meses * progresso);

    const x = (m) => margemX + m / dados.meses * (w - margemX * 2);
    const y = (v) => h - margemBase - v / max * (h - margemBase - margemTopo);

    // legenda do eixo de tempo
    ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.font = "12px Inter, sans-serif";
    ctx.fillText("Ano 0", margemX, h - 8);
    ctx.textAlign = "right";
    ctx.fillText(`Ano ${dados.meses / 12}`, w - margemX, h - 8);
    ctx.textAlign = "left";

    function linha(serie, cor){
      ctx.beginPath();
      ctx.strokeStyle = cor;
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.moveTo(x(0), y(serie[0]));

      for(let m = 1; m <= ate; m++){
        ctx.lineTo(x(m), y(serie[m]));
      }

      ctx.stroke();
    }

    linha(dados.parado, "#9ca3af");
    linha(dados.simples, "#c26bd6");
    linha(dados.composto, "#2ecc8f");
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


  /*  resultados e pergunta  */
  const moeda = (v) => P.moeda(v);

  function terminou(){
    const m = dados.meses;
    const colocado = dados.parado[m];
    const simples = dados.simples[m];
    const composto = dados.composto[m];

    $("mInvestido").textContent = moeda(colocado);
    $("mSimples").textContent = moeda(simples);
    $("mComposto").textContent = moeda(composto);
    $("mDif").textContent = moeda(composto - simples);

    $("dica").textContent = `Em ${m / 12} anos, os juros compostos ficaram ${moeda(composto - simples)} à frente dos simples!`;

    if(!P.dados.concluidos.includes(MODULO_ID)){
      $("quiz").hidden = false;
    }
    else{
      $("quiz").hidden = true;
    }
  }

  function simular(){
    const inicial = Number($("inicial").value);
    const aporte = Number($("aporte").value);
    const taxa = Number($("taxa").value);
    const anos = Math.floor(Number($("anos").value));

    if(inicial < 0 || aporte < 0 || inicial + aporte <= 0){
      $("aviso").textContent = "Coloque um valor inicial ou um aporte mensal maior que zero.";
      return;
    }

    if(!(taxa >= 0.1 && taxa <= 100) || !(anos >= 1 && anos <= 40)){
      $("aviso").textContent = "Use rendimento de 0,1% a 100% ao ano e prazo de 1 a 40 anos.";
      return;
    }

    $("aviso").textContent = "";
    $("quiz").hidden = true;
    $("dica").textContent = "Olha o dinheiro crescendo…";
    dados = calcular(inicial, aporte, taxa, anos);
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
      $("feedback").textContent = "Isso! Os compostos rendem sobre os juros anteriores, então crescem cada vez mais rápido.";
      concluir();
    }
    else{
      $("feedback").textContent = "Quase! Olhe de novo o gráfico: qual linha se afasta mais das outras?";
    }
  });

  window.addEventListener("resize", () => desenhar(1));

  if(P.dados.concluidos.includes(MODULO_ID)){
    $("dica").textContent = "Você já concluiu esta aula, mas pode simular quantas vezes quiser!";
  }

})();