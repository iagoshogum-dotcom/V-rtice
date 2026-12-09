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

// mascote comemora e depois vai para a tela principal
function entrar(usuario){
  localStorage.setItem(CHAVES.sessao, usuario);
  botaoEntrar.disabled = true;

  if(typeof ficarFeliz === "function"){
    ficarFeliz("Bem-vindo de volta! 🎉");
  }

  setTimeout(() => {
    if(typeof irPara === "function"){
      irPara("principal.html");
    }
    else{
      location.href = "principal.html";
    }
  }, 1600);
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