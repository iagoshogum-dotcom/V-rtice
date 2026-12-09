/* INÍCIO – só mostra o progresso (sem interação com os cards) */
(function(){

  const P = window.Progresso;
  const $ = (id) => document.getElementById(id);

  if(!$("aulas")){
    return;
  }

  const total = P.AULAS.length;
  const feitas = P.dados.concluidos.length;

  $("ola").textContent = `Olá, ${P.usuario}!`;
  $("saldo").textContent = P.moeda(P.dados.saldo);
  $("nivel").textContent = `${P.nivel()} · ${P.dados.xp} XP`;
  $("feitas").textContent = `${feitas} de ${total}`;
  $("barra").style.width = `${Math.round(feitas / total * 100)}%`;

  $("aulas").innerHTML = P.AULAS.map((a, i) => {
    const concluida = P.situacao(i) === "concluida";

    return `
      <article class="card ${concluida ? "concluida" : ""}">
        <span class="etiqueta">${a.tipo}</span>
        <h3>${a.titulo}</h3>
        <p>${a.texto}</p>
        <span class="selo">${concluida ? "✔ Concluída" : "Falta concluir"}</span>
      </article>`;
  }).join("");

})();