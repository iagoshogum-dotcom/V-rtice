(function(){


  if(document.querySelector(".rodape")){
    return;
  }

  const HTML = `
    <footer class="rodape">
      <div class="rodape-conteudo">

        <section>
          <h2>Vertice</h2>
          <p>Plataforma educativa de investimentos com aulas e simulações sem dinheiro real.</p>
        </section>

        <section class="rodape-membros">
          <h2>Equipe</h2>
          <ul>
            <li>Iago E. Escobar — <span id="desen">desenvolvimento</span></li>
            <li>Jaqueline de Souza da costa — <span id="css">css</span></li>
            <li>Débora Alves de Castro — <span id="js">js</span></li>
          </ul>
        </section>

        <section class="rodape-redes">
          <h2 class="redes-titulo">Redes</h2>
          <ul>
            <li><a href="https://github.com/" target="_blank" rel="noopener"><i class="fa-brands fa-github" id="icon-git" aria-hidden="true"></i> GitHub do projeto</a></li>
            <li><a href="https://www.instagram.com/" target="_blank" rel="noopener"><i class="fa-brands fa-instagram" id="icon-inst" aria-hidden="true"></i> Instagram</a></li>
          </ul>
        </section>

      </div>

      <p class="rodape-direitos">
        © <span id="ano">${new Date().getFullYear()}</span> Vertice. Projeto educacional, todos os direitos reservados.
        As simulações usam dinheiro fictício e não são recomendação de investimento.
      </p>
    </footer>`;
  document.body.insertAdjacentHTML("beforeend", HTML);

})();