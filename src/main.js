import "./style.css";
import { lerNomeUsuario, lerToken, sair } from "./api.js";
import { renderizarDoacoes } from "./pages/doacoes.js";
import { renderizarDoadores } from "./pages/doadores.js";
import { renderizarLogin } from "./pages/login.js";
import { criarElemento } from "./ui.js";

const app = document.querySelector("#app");
const topoConteudo = document.querySelector(".topo-conteudo");
const menu = document.querySelector(".menu");

const rotas = {
  "#/doadores": renderizarDoadores,
  "#/doacoes": renderizarDoacoes,
};

function atualizarMenu(rotaAtual) {
  for (const link of document.querySelectorAll(".menu a")) {
    if (link.getAttribute("href") === rotaAtual) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function atualizarCabecalho(logado) {
  menu.hidden = !logado;

  const existente = topoConteudo.querySelector(".usuario-area");
  if (existente) existente.remove();

  if (logado) {
    const areaUsuario = criarElemento(
      "div",
      { className: "usuario-area" },
      criarElemento("span", {
        className: "usuario-nome",
        textContent: lerNomeUsuario() || "",
      }),
      criarElemento("button", {
        type: "button",
        className: "btn-secundario",
        textContent: "Sair",
        onClick: () => {
          sair();
          iniciar();
        },
      }),
    );
    topoConteudo.append(areaUsuario);
  }
}

async function navegar() {
  if (!lerToken()) return;
  const hash = window.location.hash;
  const rotaAtual = rotas[hash] ? hash : "#/doadores";
  atualizarMenu(rotaAtual);
  await rotas[rotaAtual](app);
}

function iniciar() {
  if (lerToken()) {
    atualizarCabecalho(true);
    void navegar();
  } else {
    atualizarCabecalho(false);
    renderizarLogin(app, iniciar);
  }
}

window.addEventListener("hashchange", () => {
  void navegar();
});

iniciar();
