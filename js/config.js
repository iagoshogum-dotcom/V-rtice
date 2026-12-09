
(function(){

  const P = window.Progresso;
  const $ = (id) => document.getElementById(id);

  if(!$("reiniciar")){
    return;
  }

  $("conta").textContent = `Conta: ${P.usuario}`;

  function marcarTema(){
    document.querySelectorAll("[data-tema]").forEach((b) => {
      b.classList.toggle("ativo", b.dataset.tema === P.tema());
    });
  }

  document.querySelectorAll("[data-tema]").forEach((b) => {
    b.addEventListener("click", () => {
      P.definirTema(b.dataset.tema);
      marcarTema();
    });
  });

  $("reiniciar").addEventListener("click", () => {
    if(confirm("Reiniciar saldo, aulas, extrato e posições? Isso não pode ser desfeito.")){
      P.reiniciar();
      alert("Progresso reiniciado!");
    }
  });

  marcarTema();

})();