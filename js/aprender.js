(function(){

  const P = window.Progresso;
  const $ = (id) => document.getElementById(id);

  if(!$("lista")){
    return;
  }

 
  const limpar = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function render(){
    const termo = limpar($("busca").value.trim());

    const itens = P.AULAS
      .map((a, i) => ({ a, i }))
      .filter(({ a }) => limpar(a.titulo + " " + a.texto).includes(termo));

    $("lista").innerHTML = itens.map(({ a, i }) => {
      const s = P.situacao(i);
      const selo = s === "concluida" ? "✔ Concluída" : s === "disponivel" ? (a.pagina ? "▶ Abrir aula" : "Em breve") : "🔒 Bloqueada";

      return `
        <article class="card ${s} ${s !== "bloqueada" && a.pagina ? "clicavel" : ""}" data-i="${i}">
          <span class="etiqueta">${a.tipo}</span>
          <h3>${a.titulo}</h3>
          <p>${a.texto}</p>
          <span class="selo">${selo}</span>
        </article>`;
    }).join("");

    $("semResultado").hidden = itens.length > 0;
  }

  $("busca").addEventListener("input", render);

  $("lista").addEventListener("click", (e) => {
    const card = e.target.closest(".card");

    if(!card){
      return;
    }

    const i = Number(card.dataset.i);
    const aula = P.AULAS[i];

    if(P.situacao(i) !== "bloqueada" && aula.pagina){
      (window.irPara || ((u) => { location.href = u; }))(aula.pagina);
    }
  });

  render();

})();