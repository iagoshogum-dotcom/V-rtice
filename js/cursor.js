 (function(){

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
  document.documentElement.classList.add("cursor-custom");

const CHAVE_POSICAO = "cursorPos";
let salva = null;

try{
  salva = JSON.parse(sessionStorage.getItem(CHAVE_POSICAO));
}
catch{
  salva = null;
}

if(salva && typeof salva.x === "number"){
  cursor.style.left = `${salva.x - 7.5}px`;
  cursor.style.top = `${salva.y - 7.5}px`;
  ultimo = { x: salva.x, y: salva.y };
}
else{
  cursor.style.opacity = "0";
}


  /*  SEGUIR O MOUSE E DEIXAR RASTRO */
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

    
    cursor.style.left = `${e.clientX - 7.5}px`;
    cursor.style.top = `${e.clientY - 7.5}px`;
    sessionStorage.setItem(CHAVE_POSICAO, JSON.stringify({ x: e.clientX, y: e.clientY }));


    const andou = Math.hypot(e.clientX - ultimo.x, e.clientY - ultimo.y);

    if(andou > DISTANCIA_RASTRO){
      criarRastro(e.clientX, e.clientY);
      ultimo = { x: e.clientX, y: e.clientY };
    }
  });


  /* efeito de expandir */
  document.addEventListener("mousedown", () => {
    cursor.classList.remove("cursor-expand");

    
    void cursor.offsetWidth;

    cursor.classList.add("cursor-expand");
    setTimeout(() => cursor.classList.remove("cursor-expand"), 400);
  });

})();