import { entrar } from "../api.js";
import { criarElemento, limparMensagem, mostrarMensagem } from "../ui.js";

export function renderizarLogin(app, aoEntrar) {
  const msg = criarElemento("p", { role: "status", hidden: true });

  const inputEmail = criarElemento("input", {
    name: "email",
    type: "email",
    required: true,
    autocomplete: "username",
  });

  const inputSenha = criarElemento("input", {
    name: "senha",
    type: "password",
    required: true,
    autocomplete: "current-password",
  });

  const btnEntrar = criarElemento("button", {
    type: "submit",
    className: "btn-primario",
    textContent: "Entrar",
  });

  const form = criarElemento(
    "form",
    {},
    criarElemento("label", {}, "E-mail", inputEmail),
    criarElemento("label", {}, "Senha", inputSenha),
    msg,
    btnEntrar,
  );

  const secao = criarElemento(
    "section",
    { className: "painel login-painel" },
    criarElemento("h1", { textContent: "Entrar no Ong-DigiMais" }),
    form,
  );

  app.replaceChildren(secao);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    limparMensagem(msg);
    btnEntrar.disabled = true;

    try {
      await entrar(inputEmail.value.trim(), inputSenha.value);
      aoEntrar();
    } catch (erro) {
      mostrarMensagem(msg, erro.message, "erro");
      inputSenha.value = "";
      inputSenha.focus();
    } finally {
      btnEntrar.disabled = false;
    }
  });
}
