(function(){

  const menu = document.getElementById("menu");

  if(!menu){
    return;
  }

  const ITENS = [
    ["principal.html",     "fa-house",     "Início"],
    ["aprender.html",      "fa-book-open", "Aprender"],
    ["simulador.html",     "fa-chart-line","Simulador"],
    ["carteira.html",      "fa-wallet",    "Carteira"],
    ["configuracoes.html", "fa-gear",      "Configurações"],
    ["sobre.html",         "fa-circle-info","Sobre"],
  ];

  const atual = location.pathname.split("/").pop() || "principal.html";

  menu.innerHTML = `
    <div class="marca">
      <img src="/img/mascote.png" alt="Logo do Vertice">
      <h2>ERtice</h2>
    </div>

    <nav>
      ${ITENS.map(([href, icone, nome]) => `
        <a href="${href}" class="${href === atual ? "ativo" : ""}">
          <i class="fa-solid ${icone}"></i> ${nome}
        </a>`).join("")}
    </nav>

    <button type="button" id="sair"><i class="fa-solid fa-right-from-bracket"></i> Sair</button>`;

  document.getElementById("sair").addEventListener("click", () => {
    localStorage.removeItem("usuarioLogado");
    (window.irPara || ((u) => { location.href = u; }))("login.html");
  });

})();