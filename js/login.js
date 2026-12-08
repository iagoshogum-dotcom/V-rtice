/* LOGIN */
const CHAVES = {
  usuarios: "bancoUsuarios",
  sessao: "usuarioLogado",
};

const formLogin = document.getElementById("loginForm");
const alertaLogin = document.getElementById("loginAlert");
const campoEmail = document.getElementById("email");
const campoSenha = document.getElementById("senha");
const botaoEntrar = document.getElementById("entrarBtn");
const botaoDemo = document.getElementById("demoLoginBtn");

function mostrarAlerta(texto, tipo = "error"){
  alertaLogin.textContent = texto;
  alertaLogin.className = `alert show alert-${tipo}`;
}

//entrou: mascote comemora 
function entrar(usuario){
  localStorage.setItem(CHAVES.sessao, usuario);
  botaoEntrar.disabled = true;

  ficarFeliz("Bem-vindo de volta! 🎉");
  setTimeout(() => irPara("principal.html"), 1600);
}


const params = new URLSearchParams(window.location.search);
const emailInicial = params.get("email");

if(emailInicial){
  campoEmail.value = emailInicial;
  mostrarAlerta("Conta criada com sucesso! Digite sua senha para entrar.", "success");
}

formLogin.addEventListener("submit", (e) => {
  e.preventDefault();

  const digitado = campoEmail.value.trim().toLowerCase();
  const senha = campoSenha.value;
  const usuarios = JSON.parse(localStorage.getItem(CHAVES.usuarios)) || [];

  
  const encontrado = usuarios.find((u) => (u.email === digitado || u.usuario === digitado) && u.senha === senha);

  if(!encontrado){
    mostrarAlerta("E-mail/usuário ou senha inválidos.");
    return;
  }

  mostrarAlerta(`Olá, ${encontrado.usuario}!`, "success");
  entrar(encontrado.usuario);
});

botaoDemo.addEventListener("click", () => entrar("demo"));

/* CURSOR PERSONALIZADO */
(function(){


  /* CONFIGURAÇÃO */
  const CORES_RASTRO = [
    "rgb(9, 158, 113)",
    "rgb(13, 199, 190)",
    "#7c3aed",
    "#a06cf8",
  ];

  const DISTANCIA_RASTRO = 14; 



  const cursor = document.querySelector(".cursor");

  if(!cursor){
    return;
  }

  let ultimo = { x: 0, y: 0 };
  let corAtual = 0;

  document.documentElement.classList.add("cursor-custom");
  cursor.style.opacity = "0";


  /* SEGUIR O MOUSE E DEIXAR RASTRO */
  function criarRastro(x, y){
    const rastro = document.createElement("span");

    rastro.className = "rastro";
    rastro.style.left = `${x - 4}px`;
    rastro.style.top = `${y - 4}px`;
    rastro.style.setProperty("--cor-rastro", CORES_RASTRO[corAtual++ % CORES_RASTRO.length]);

    document.body.appendChild(rastro);
    rastro.addEventListener("animationend", () => rastro.remove());
  }

  document.addEventListener("mousemove", (e) => {
    cursor.style.opacity = "";

   
    cursor.style.left = `${e.pageX - 7.5}px`;
    cursor.style.top = `${e.pageY - 7.5}px`;

    const andou = Math.hypot(e.pageX - ultimo.x, e.pageY - ultimo.y);

    if(andou > DISTANCIA_RASTRO){
      criarRastro(e.pageX, e.pageY);
      ultimo = { x: e.pageX, y: e.pageY };
    }
  });


  /* CLIQUE */
  document.addEventListener("mousedown", () => {
    cursor.classList.remove("cursor-expand");

  
    void cursor.offsetWidth;

    cursor.classList.add("cursor-expand");
    setTimeout(() => cursor.classList.remove("cursor-expand"), 400);
  });

})();



/* MASCOTE  */
(function(){


  /* CONFIGURAÇÃO  */
  const IDS = {
    usuario: "usuario",
    email:   "email",
    senha:   "senha",
    senha2:  "confirmar-senha",
  };

  const TEXTOS = {
    usuario:      "Exemplo: iago_silva",
    email:        "Exemplo: nome.sobrenome@gmail.com",
    senhaOculta:  "Não olho nada! Estou me esforçando… 😖",
    senhaVisivel: "Senha à mostra… veja se ninguém está olhando!",
    feliz:        "Cadastro feito! 🎉",
  };

  
  const OLHOS = [
    { x: 110, y: 70 },
    { x: 355, y: 70 },
  ];

  const ALCANCE_PUPILA = 12; 


  /* ELEMENTOS */
  const $ = (id) => document.getElementById(id);

  const svg = $("mascote");
  const pupilas = svg.querySelectorAll(".pupila");


  /* OLHOS QUE SEGUEM O MOUSE */
  let mouse = { x: window.innerWidth, y: window.innerHeight / 2 }; 
  let campoOlhado = null;                                          
  const posicao = OLHOS.map(() => ({ x: 0, y: 0 }));

  document.addEventListener("mousemove", (e) => {
    mouse = { x: e.clientX, y: e.clientY };
  });

  
  function paraSvg(clientX, clientY){
    const ponto = svg.createSVGPoint();
    ponto.x = clientX;
    ponto.y = clientY;
    return ponto.matrixTransform(svg.getScreenCTM().inverse());
  }

  function olhar(){
    let alvo = mouse;

    if(campoOlhado){
      const r = campoOlhado.getBoundingClientRect();
      alvo = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    const p = paraSvg(alvo.x, alvo.y);

    OLHOS.forEach((olho, i) => {
      const dx = p.x - olho.x;
      const dy = p.y - olho.y;
      const d = Math.hypot(dx, dy) || 1;
      const forca = Math.min(ALCANCE_PUPILA, d / 10);

      
      posicao[i].x += (dx / d * forca - posicao[i].x) * 0.2;
      posicao[i].y += (dy / d * forca - posicao[i].y) * 0.2;

      pupilas[i].setAttribute("transform", `translate(${posicao[i].x.toFixed(2)} ${posicao[i].y.toFixed(2)})`);
    });

    requestAnimationFrame(olhar);
  }

  requestAnimationFrame(olhar);


  /* PISCAR */
  function piscar(){
    svg.classList.add("piscando");
    setTimeout(() => svg.classList.remove("piscando"), 140);
  }

  function agendarPiscada(){
    const espera = 2500 + Math.random() * 3500;

    setTimeout(() => {
      piscar();

      // às vezes pisca duas vezes seguidas
      if(Math.random() < 0.25){
        setTimeout(piscar, 280);
      }

      agendarPiscada();
    }, espera);
  }

  agendarPiscada();


  /*  BALÃO  */
  let timerBalao = null;
  let textoBalao = "";

  function falar(texto){
    if(texto === textoBalao){
      return;
    }

    textoBalao = texto;
    clearInterval(timerBalao);

    const balao = $("balao");
    const span = $("balaoTexto");

    if(!texto){
      balao.classList.remove("visivel");
      return;
    }

    span.textContent = "";
    balao.classList.add("visivel");

    let i = 0;
    timerBalao = setInterval(() => {
      span.textContent = texto.slice(0, ++i);

      if(i >= texto.length){
        clearInterval(timerBalao);
      }
    }, 35);
  }


  /* parado, apontando, forçando e feliz */
  let travado = false; 

  function estado(nome){
    svg.classList.remove("apontando", "forcando", "feliz");

    if(nome){
      svg.classList.add(nome);
    }
  }

  function atualizar(){
    if(travado){
      return;
    }

    const ativo = document.activeElement;
    const ehSenha = ativo && (ativo.id === IDS.senha || ativo.id === IDS.senha2);
    campoOlhado = null;

    if(ehSenha && ativo.type === "password"){
      estado("forcando");
      falar(TEXTOS.senhaOculta);
    }
    else if(ehSenha){
      estado(null);
      campoOlhado = ativo;
      falar(TEXTOS.senhaVisivel);
    }
    else if(ativo && ativo.id === IDS.email){
      estado("apontando");
      campoOlhado = ativo;
      falar(TEXTOS.email);
    }
    else if(ativo && ativo.id === IDS.usuario){
      estado("apontando");
      campoOlhado = ativo;
      falar(TEXTOS.usuario);
    }
    else{
      estado(null);
      falar("");
    }
  }

  Object.values(IDS).forEach((id) => {
    const campo = $(id);

    if(!campo){
      return;
    }

    campo.addEventListener("focus", atualizar);
    campo.addEventListener("blur", () => setTimeout(atualizar, 0));
  });


  /*OLHINHO*/
  document.querySelectorAll(".olho").forEach((botao) => {
  
    botao.addEventListener("mousedown", (e) => e.preventDefault());

    botao.addEventListener("click", () => {
      const campo = $(botao.dataset.alvo);
      const mostrar = campo.type === "password";

      campo.type = mostrar ? "text" : "password";
      botao.classList.toggle("ligado", mostrar);
      campo.focus();
      atualizar();
    });
  });


  /* FICAR FELIZ */
  window.ficarFeliz = function(texto, depois){
    travado = true;
    campoOlhado = null;
    estado("feliz");
    falar(texto || TEXTOS.feliz);

    setTimeout(() => {
      travado = false;
      atualizar();

      if(depois){
        depois();
      }
    }, 2800);
  };

})();