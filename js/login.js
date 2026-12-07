const STORAGE_KEYS = {
    USERS: "vertice_users",
    SESSION: "vertice_session",
    THEME: "vertice_theme"
  };
  
  function getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || "dark";
  }
  
  function applyTheme(theme) {
    const isLight = theme === "light";
    document.body.classList.toggle("light-theme", isLight);
    localStorage.setItem(STORAGE_KEYS.THEME, isLight ? "light" : "dark");
  
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.textContent = isLight ? "Purple Dark" : "Modo Claro";
    });
  }
  
  function initTheme() {
    applyTheme(getTheme());
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(getTheme() === "dark" ? "light" : "dark");
      });
    });
  }
  
  function setSession(user) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
  }
  
  function showAlert(el, message, type = "error") {
    if (!el) return;
    el.textContent = message;
    el.className = `alert show alert-${type}`;
  }
  
  function initLogin() {
    const form = document.getElementById("loginForm");
    if (!form) return;
  
    const alertBox = document.getElementById("loginAlert");
    const emailInput = document.getElementById("loginEmail");
    const senhaInput = document.getElementById("loginSenha");
    const demoBtn = document.getElementById("demoLoginBtn");
  
    const params = new URLSearchParams(window.location.search);
    const prefillEmail = params.get("email");
    if (prefillEmail && emailInput) {
      emailInput.value = prefillEmail;
      showAlert(alertBox, "Conta criada com sucesso! Digite sua senha para entrar.", "success");
    }
  
  
  
  
    form.addEventListener("submit", (e) => {
      e.preventDefault();
  
      const email = emailInput.value.trim().toLowerCase();
      const senha = senhaInput.value;
  
      const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
      const found = users.find((u) => u.email === email && u.senha === senha);
  
      if (!found) {
        showAlert(alertBox, "E-mail ou senha inválidos.");
        return;
      }
  
      setSession({
        nome: found.nome,
        email: found.email,
        perfil: found.perfil
      });
  
      window.location.href = "index.html";
    });
  
    if (demoBtn) {
      demoBtn.addEventListener("click", () => {
        setSession({
          nome: "Aluno Vertice",
          email: "demo@vertice.com",
          perfil: "Iniciante"
        });
        window.location.href = "index.html";
      });
    }
  }
  
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initLogin();
  });