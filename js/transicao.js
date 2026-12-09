
(function(){
  const NATIVO = "onpageswap" in window;
  const TEMPO_SAIDA = 300;

  if(!NATIVO){
    document.documentElement.classList.add("fb");
  }

  function irPara(url){
    if(NATIVO){
      location.href = url;
      return;
    }

    document.documentElement.classList.add("fb-saindo");
    setTimeout(() => { location.href = url; }, TEMPO_SAIDA);
  }

  window.irPara = irPara;

  if(!NATIVO){
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");

      if(!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey){
        return;
      }

      const mesmaOrigem = a.origin === location.origin;
      const soAncora = a.hash && a.pathname === location.pathname;

      if(mesmaOrigem && !soAncora){
        e.preventDefault();
        irPara(a.href);
      }
    });
  }

})();