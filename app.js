const TEMAS = {
  pomar: "Fruticultura",
  horta: "Horta",
  vinha: "Vinha e vinho",
  olival: "Olival e azeite",
};
const NIVEIS = { facil: ["Fácil", 1], medio: ["Médio", 2], mestre: ["De mestre", 3] };
const CHAVE = "baldos.feitas";

const app = document.getElementById("app");
const temaDe = (p) => p.id.split("-")[0];
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Cada frase fica no seu parágrafo. Uma frase nova nunca começa por minúscula.
const frases = (t) => t.replace(/([.!?…]»?)\s+(?=[^a-zà-ÿ])/g, "$1\n").split("\n").map(esc);

// --- Perguntas já feitas (guardadas no navegador) ---
let feitas = new Set();
try {
  feitas = new Set(JSON.parse(localStorage.getItem(CHAVE)) || []);
} catch { /* sem armazenamento, o quizz funciona na mesma */ }

function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify([...feitas])); } catch { /* idem */ }
}
function marcar(p) {
  feitas.add(p.id);
  guardar();
}
function esquecer(perguntas) {
  perguntas.forEach((p) => feitas.delete(p.id));
  guardar();
}

// --- Jogo ---
let jogo = null; // { tema, historico: [{ p, ordem, revelada, tentadas }], pos }

const doTema = (tema) => (tema === "tudo" ? PERGUNTAS : PERGUNTAS.filter((p) => temaDe(p) === tema));

function baralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function tirarPergunta() {
  const livres = doTema(jogo.tema).filter((p) => !feitas.has(p.id));
  if (!livres.length) return false;
  const p = livres[Math.floor(Math.random() * livres.length)];
  const indices = p.opcoes.map((_, i) => i);
  jogo.historico.push({ p, ordem: p.tipo === "vf" ? indices : baralhar(indices), revelada: false, tentadas: [] });
  jogo.pos = jogo.historico.length - 1;
  return true;
}

function seguinte() {
  if (jogo.pos < jogo.historico.length - 1) {
    jogo.pos++;
  } else {
    const atual = jogo.historico[jogo.pos];
    if (atual) marcar(atual.p);
    if (!tirarPergunta()) return mostrarFim();
  }
  mostrarPergunta();
}

function anterior() {
  if (jogo.pos > 0) {
    jogo.pos--;
    mostrarPergunta();
  }
}

function revelar() {
  const atual = jogo.historico[jogo.pos];
  if (atual.revelada) return;
  atual.revelada = true;
  marcar(atual.p);
  mostrarPergunta();
}

// Tocar numa opção: se acertar, revela a explicação. Se falhar, a mesa pode tentar outra.
function escolher(i) {
  const atual = jogo.historico[jogo.pos];
  if (atual.revelada || i === undefined || atual.tentadas.includes(i)) return;
  atual.tentadas.push(i);
  if (i === atual.p.certa || atual.p.tipo === "vf") revelar();
  else mostrarPergunta();
}

// --- Ecrãs ---
function mostrarInicio() {
  jogo = null;
  document.body.dataset.tema = "inicio";
  const n = PERGUNTAS.filter((p) => feitas.has(p.id)).length;
  app.className = "inicio";
  app.innerHTML = `
    <header class="capa">
      <h1>Baldos</h1>
      <p>Perguntas de agricultura para discutir à mesa.</p>
      <a class="botao principal grande" href="#tudo">Começar</a>
    </header>
    <nav class="temas" aria-label="Escolher um tema">
      ${Object.entries(TEMAS).map(([id, nome]) => `
        <a class="tema" data-tema="${id}" href="#${id}">${BONECOS[id]}<span>${nome}</span></a>`).join("")}
    </nav>
    <footer class="progresso">
      ${n ? `<span>${n} de ${PERGUNTAS.length} perguntas já feitas</span>
             <button class="ligacao" data-acao="recomecar">Recomeçar do zero</button>`
          : `<span>${PERGUNTAS.length} perguntas</span>`}
    </footer>`;
}

function desenharPergunta({ p, ordem, revelada, tentadas }) {
  const tema = temaDe(p);
  const [nivel, pontos] = NIVEIS[p.nivel];
  document.body.dataset.tema = tema;
  app.className = `jogo${revelada ? " revelada" : ""}`;
  app.innerHTML = `
    <header class="topo">
      <a class="marca" href="#">Baldos</a>
      <span class="etiqueta">${TEMAS[tema]}</span>
      <span class="nivel"><i aria-hidden="true">${"●".repeat(pontos)}<b>${"●".repeat(3 - pontos)}</b></i> ${nivel}</span>
    </header>
    <section class="conteudo">
      <h1 tabindex="-1">${frases(p.pergunta).map((f) => `<span>${f}</span>`).join(" ")}</h1>
      <ol class="opcoes">
        ${ordem.map((i, n) => {
          const certa = revelada && i === p.certa;
          const falhada = tentadas.includes(i) && i !== p.certa;
          const estado = certa ? "certa" : falhada ? "falhada" : revelada ? "apagada" : "";
          return `
          <li${estado === "apagada" ? ' class="resto"' : ""}><button class="opcao ${estado}" data-acao="escolher" data-opcao="${i}" ${revelada || falhada ? "disabled" : ""}>
            <b class="letra">${(p.tipo === "vf" ? "VF" : "ABCD")[n]}</b>
            <span>${esc(p.opcoes[i])}</span>
            ${certa ? "<em>✓ Certo</em>" : falhada ? "<em>✗ Errado</em>" : ""}
          </button></li>`;
        }).join("")}
      </ol>
      ${revelada ? `
        <div class="explicacao" tabindex="-1">
          ${frases(p.explicacao).map((f) => `<p>${f}</p>`).join("")}
          ${p.depende ? `<p class="depende">${esc(p.depende)}</p>` : ""}
        </div>` : ""}
    </section>
    <aside class="figura">${BONECOS[p.cena] || BONECOS[tema]}</aside>
    <footer class="controlos">
      <button class="botao" data-acao="anterior" ${jogo.pos === 0 ? "disabled" : ""}>Anterior</button>
      ${revelada ? "" : `<button class="botao principal" data-acao="revelar">Ver resposta</button>`}
      <button class="botao${revelada ? " principal" : ""}" data-acao="seguinte">Seguinte</button>
    </footer>`;
}

// A letra é a maior que caiba no ecrã, antes e depois da resposta.
// Medem-se os dois estados, para o tamanho não mudar ao revelar.
const empilhado = matchMedia("(max-width: 600px), (orientation: portrait)");
const LETRA = { max: 1.7, min: 0.4, passo: 0.05 };

function cabe() {
  const caixa = (s) => app.querySelector(s).getBoundingClientRect();
  const conteudo = caixa(".conteudo"), controlos = caixa(".controlos");
  return conteudo.top >= caixa(".topo").bottom - 1 &&
    conteudo.bottom <= controlos.top + 1 &&
    controlos.bottom <= app.getBoundingClientRect().bottom + 1 &&
    [...app.querySelectorAll(".opcao, .conteudo h1, .explicacao")].every((c) => c.scrollWidth <= c.clientWidth);
}

function ajustarLetra(entrada) {
  let n = LETRA.max;
  for (const revelada of [true, false]) {
    desenharPergunta({ ...entrada, revelada });
    app.style.setProperty("--letra", n.toFixed(2));
    while (n > LETRA.min && !cabe()) app.style.setProperty("--letra", (n -= LETRA.passo).toFixed(2));
  }
}

function mostrarPergunta() {
  const entrada = jogo.historico[jogo.pos];
  ajustarLetra(entrada);
  desenharPergunta(entrada);
  // Ao alto, a cena fica com o espaço que sobra. Se for pouco, não se mostra.
  const figura = app.querySelector(".figura");
  if (empilhado.matches) figura.hidden = figura.clientHeight < 80;
  // O foco sai dos botões, para que o espaço revele sempre a resposta.
  app.querySelector(entrada.revelada ? ".explicacao" : "h1").focus({ preventScroll: true });
}

function mostrarFim() {
  const tema = jogo.tema;
  document.body.dataset.tema = tema === "tudo" ? "inicio" : tema;
  app.className = "fim";
  app.innerHTML = `
    ${BONECOS[tema === "tudo" ? "vinha" : tema]}
    <h1>Já não há perguntas novas</h1>
    <p>${tema === "tudo" ? "Responderam a todas." : `Responderam a todas de ${TEMAS[tema].toLowerCase()}.`}</p>
    <div class="controlos">
      <a class="botao" href="#">Início</a>
      <button class="botao principal" data-acao="repetir">Repetir estas perguntas</button>
    </div>`;
}

// --- Navegação: #tudo, #pomar, #horta, #vinha, #olival ---
function navegar() {
  const tema = location.hash.slice(1);
  if (tema !== "tudo" && !Object.hasOwn(TEMAS, tema)) return mostrarInicio();
  jogo = { tema, historico: [], pos: -1 };
  if (tirarPergunta()) mostrarPergunta();
  else mostrarFim();
}

const ACOES = {
  anterior,
  seguinte,
  revelar,
  escolher: (botao) => escolher(Number(botao.dataset.opcao)),
  repetir() {
    esquecer(doTema(jogo.tema));
    navegar();
  },
  recomecar() {
    if (confirm("Esquecer as perguntas já feitas e recomeçar do zero?")) {
      esquecer(PERGUNTAS);
      mostrarInicio();
    }
  },
};

app.addEventListener("click", (e) => {
  const botao = e.target.closest("[data-acao]");
  if (botao) ACOES[botao.dataset.acao](botao);
});

document.addEventListener("keydown", (e) => {
  if (!app.classList.contains("jogo") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "ArrowRight") seguinte();
  else if (e.key === "ArrowLeft") anterior();
  else if (/^[vf]$/i.test(e.key) && jogo.historico[jogo.pos].p.tipo === "vf") escolher("vf".indexOf(e.key.toLowerCase()));
  else if (/^[1-4a-d]$/i.test(e.key)) escolher(jogo.historico[jogo.pos].ordem["1234abcd".indexOf(e.key.toLowerCase()) % 4]);
  else if ((e.key === " " || e.key === "Enter") && !e.target.closest("button, a")) {
    e.preventDefault();
    if (!e.repeat) revelar();
  }
});

window.addEventListener("hashchange", navegar);
window.addEventListener("resize", () => {
  if (app.classList.contains("jogo")) mostrarPergunta();
});
document.fonts.ready.then(() => {
  if (app.classList.contains("jogo")) mostrarPergunta();
});
navegar();
