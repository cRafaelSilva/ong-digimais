import "./style.css";
import { renderizarDoacoes } from "./pages/doacoes.js";
import { renderizarDoadores } from "./pages/doadores.js";

const app = document.querySelector("#app");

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

async function navegar() {
  const hash = window.location.hash;
  const rotaAtual = rotas[hash] ? hash : "#/doadores";
  atualizarMenu(rotaAtual);
  await rotas[rotaAtual](app);
}

window.addEventListener("hashchange", () => {
  void navegar();
});

void navegar();
