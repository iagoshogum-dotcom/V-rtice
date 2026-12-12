(function(){

  const usuario = localStorage.getItem("usuarioLogado");
  const chave = `progresso:${usuario || "visitante"}`;
  const chaveTema = `tema:${usuario || "visitante"}`;   

  const padrao = () => ({ saldo: 10000, xp: 0, concluidos: [], historico: [], posicoes: {} });

  function carregar(){
    try{
      return Object.assign(padrao(), JSON.parse(localStorage.getItem(chave)) || {});
    }
    catch{
      return padrao();
    }
  }

  const Progresso = {
    usuario: usuario || "visitante",
    dados: carregar(),

    
    AULAS: [
      { id: "primeiros-passos", tipo: "Aula",      titulo: "Primeiros passos",        texto: "O que é investir e por que o dinheiro parado perde valor.", pagina: "primeiros-passos.html" },
      { id: "juros-compostos",  tipo: "Simulação", titulo: "Juros compostos",         texto: "Veja o dinheiro crescendo mês a mês num gráfico.", pagina: "juros-compostos.html" },
      { id: "renda-fixa",       tipo: "Simulação", titulo: "Poupança vs. renda fixa", texto: "Compare onde o seu dinheiro rende mais.", pagina: "renda-fixa.html" },
      { id: "acoes",            tipo: "Simulação", titulo: "Ações na bolsa",          texto: "Compre e venda ações de empresas fictícias." },
      { id: "diversificacao",   tipo: "Simulação", titulo: "Diversificação",          texto: "Monte uma carteira e entenda por que não pôr tudo num só lugar." },
      { id: "crises",           tipo: "Cenário",   titulo: "Crises e inflação",       texto: "Reaja a uma crise e veja o resultado da sua decisão." },
      { id: "final",            tipo: "Desafio",   titulo: "Desafio final",           texto: "Dobre o saldo sem perder mais de 10%." },
    ],


    situacao(i){
      const c = this.dados.concluidos;

      if(c.includes(this.AULAS[i].id)){
        return "concluida";
      }

      return i === 0 || c.includes(this.AULAS[i - 1].id) ? "disponivel" : "bloqueada";
    },

    salvar(){
      localStorage.setItem(chave, JSON.stringify(this.dados));
    },

  
    registrar(tipo, descricao, valor){
      this.dados.historico.push({ data: Date.now(), tipo, descricao, valor });
      this.salvar();
    },

    reiniciar(){
      this.dados = padrao();
      this.salvar();
    },

    moeda: (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),

    nivel(){
      return Math.floor(this.dados.xp / 100) + 1;
    },

    definirTema(tema){
      localStorage.setItem(chaveTema, tema);
      document.documentElement.dataset.tema = tema;
    },

    tema(){
      return localStorage.getItem(chaveTema) || "escuro";
    },
  };

  window.Progresso = Progresso;

  document.documentElement.dataset.tema = Progresso.tema();

})();