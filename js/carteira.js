
(function(){

  const P = window.Progresso;
  const $ = (id) => document.getElementById(id);

  if(!$("extrato")){
    return;
  }

  const investido = Object.values(P.dados.posicoes).reduce((soma, p) => soma + p.custo, 0);

  $("saldo").textContent = P.moeda(P.dados.saldo);
  $("investido").textContent = P.moeda(investido);
  $("total").textContent = P.moeda(P.dados.saldo + investido);

  const hist = [...P.dados.historico].reverse();   // mais recente primeiro

  $("extrato").innerHTML = hist.map((h) => `
    <tr>
      <td>${new Date(h.data).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</td>
      <td>${h.descricao}</td>
      <td class="num ${h.valor >= 0 ? "verde" : "vermelho"}">${h.valor >= 0 ? "+" : ""}${P.moeda(h.valor)}</td>
    </tr>`).join("");

  $("semExtrato").hidden = hist.length > 0;

})();