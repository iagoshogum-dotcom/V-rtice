/* SIMULADOR */
(function(){

  const P = window.Progresso;
  const $ = (id) => document.getElementById(id);

  if(!$("ativos")){
    return;
  }


  /* ativos e preços */
  const ATIVOS = [
    { id: "VERT3",  nome: "Vertice S.A.",     base: 25,  vol: 0.012, drift: 0.0000 },
    { id: "ROXO4",  nome: "Roxo Energia",     base: 18,  vol: 0.016, drift: 0.0001 },
    { id: "ONDA3",  nome: "Onda Tech",        base: 42,  vol: 0.030, drift: 0.0000 },
    { id: "FIXA11", nome: "Fundo Renda Fixa", base: 100, vol: 0.002, drift: 0.0004 },
  ];

  const HISTORICO_MAX = 80;
  const MS_TICK = 1000;

  function passo(preco, a){
    return Math.max(1, preco * (1 + a.drift + (Math.random() - 0.5) * 2 * a.vol));
  }

  ATIVOS.forEach((a) => {
    a.hist = [a.base];

    for(let i = 1; i < 60; i++){
      a.hist.push(passo(a.hist[i - 1], a));
    }

    a.preco = a.hist[a.hist.length - 1];
    a.abertura = a.hist[0];
  });

  let atual = ATIVOS[0];
  const arred = (v) => Math.round(v * 100) / 100;
  const pct = (v) => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(2).replace(".", ",")}%`;


  /* desenho */
  function listarAtivos(){
    $("ativos").innerHTML = ATIVOS.map((a) => {
      const v = a.preco / a.abertura - 1;

      return `
        <button type="button" data-id="${a.id}" class="${a === atual ? "ativo" : ""}">
          <strong>${a.id}</strong><span>${P.moeda(a.preco)}</span>
          <small>${a.nome}</small><small class="${v >= 0 ? "verde" : "vermelho"}">${pct(v)}</small>
        </button>`;
    }).join("");
  }

  function grafico(){
    const canvas = $("grafico");
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const dados = atual.hist;
    const min = Math.min(...dados) * 0.995;
    const max = Math.max(...dados) * 1.005;
    const x = (i) => 10 + i / (HISTORICO_MAX - 1) * (w - 20);
    const y = (v) => h - 10 - (v - min) / (max - min || 1) * (h - 20);
    const cor = dados[dados.length - 1] >= dados[0] ? "#2ecc8f" : "#ef4444";

    ctx.beginPath();
    dados.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.strokeStyle = cor;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  function painel(){
    const v = atual.preco / atual.abertura - 1;
    const pos = P.dados.posicoes[atual.id];

    $("nome").textContent = `${atual.id} · ${atual.nome}`;
    $("preco").textContent = P.moeda(atual.preco);
    $("variacao").textContent = `${pct(v)} desde que você abriu a bolsa`;
    $("variacao").className = v >= 0 ? "verde" : "vermelho";
    $("posicao").textContent = pos ? `Você tem ${pos.qtd} unidade(s)` : "Você não tem este ativo";
    $("saldo").textContent = P.moeda(P.dados.saldo);
  }

  function posicoes(){
    const linhas = Object.entries(P.dados.posicoes).map(([id, p]) => {
      const a = ATIVOS.find((x) => x.id === id);
      const valor = a.preco * p.qtd;
      const res = valor - p.custo;

      return `
        <tr>
          <td><strong>${id}</strong></td>
          <td class="num">${p.qtd}</td>
          <td class="num">${P.moeda(p.custo / p.qtd)}</td>
          <td class="num">${P.moeda(a.preco)}</td>
          <td class="num ${res >= 0 ? "verde" : "vermelho"}">${P.moeda(res)} (${pct(res / p.custo)})</td>
        </tr>`;
    });

    $("posicoes").innerHTML = linhas.length ? linhas.join("") : `<tr><td colspan="5" class="vazio">Você ainda não comprou nenhum ativo.</td></tr>`;
  }

  function desenhar(){
    listarAtivos();
    painel();
    grafico();
    posicoes();
  }


  /* compra e venda */
  function ordem(tipo){
    const qtd = Math.floor(Number($("qtd").value));
    const pos = P.dados.posicoes[atual.id];

    if(!qtd || qtd < 1){
      $("msg").textContent = "Digite uma quantidade (1 ou mais).";
      return;
    }

    const valor = arred(qtd * atual.preco);

    if(tipo === "compra"){
      if(valor > P.dados.saldo){
        $("msg").textContent = "Saldo insuficiente para essa compra.";
        return;
      }

      const p = P.dados.posicoes[atual.id] = pos || { qtd: 0, custo: 0 };
      p.qtd += qtd;
      p.custo = arred(p.custo + valor);
      P.dados.saldo = arred(P.dados.saldo - valor);
      P.registrar("compra", `Comprou ${qtd}x ${atual.id} a ${P.moeda(atual.preco)}`, -valor);
      $("msg").textContent = `Comprou ${qtd}x ${atual.id} por ${P.moeda(valor)}.`;
    }
    else{
      if(!pos || qtd > pos.qtd){
        $("msg").textContent = "Você não tem essa quantidade para vender.";
        return;
      }

      const custoParte = pos.custo * (qtd / pos.qtd);
      const lucro = arred(valor - custoParte);

      pos.qtd -= qtd;
      pos.custo = arred(pos.custo - custoParte);

      if(pos.qtd === 0){
        delete P.dados.posicoes[atual.id];
      }

      P.dados.saldo = arred(P.dados.saldo + valor);
      P.registrar("venda", `Vendeu ${qtd}x ${atual.id} (${lucro >= 0 ? "lucro" : "prejuízo"} de ${P.moeda(Math.abs(lucro))})`, valor);
      $("msg").textContent = `Vendeu ${qtd}x ${atual.id} por ${P.moeda(valor)}.`;
    }

    P.salvar();
    desenhar();
  }

  $("comprar").addEventListener("click", () => ordem("compra"));
  $("vender").addEventListener("click", () => ordem("venda"));

  $("ativos").addEventListener("click", (e) => {
    const b = e.target.closest("button");

    if(b){
      atual = ATIVOS.find((a) => a.id === b.dataset.id);
      desenhar();
    }
  });

  window.addEventListener("resize", grafico);


  /* relógio da bolsa */
  setInterval(() => {
    ATIVOS.forEach((a) => {
      a.preco = passo(a.preco, a);
      a.hist.push(a.preco);

      if(a.hist.length > HISTORICO_MAX){
        a.hist.shift();
      }
    });

    desenhar();
  }, MS_TICK);

  desenhar();

})();