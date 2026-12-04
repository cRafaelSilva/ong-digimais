import { cadastrarDoador, editarDoador, excluirDoador, listarDoadores } from "../api.js";
import { criarElemento, limparMensagem, mostrarMensagem } from "../ui.js";

export async function renderizarDoadores(app) {
  let idEmEdicao = null;

  const tituloForm = criarElemento("h2", { textContent: "Novo doador" });
  const msgForm = criarElemento("p", { role: "status", hidden: true });

  const inputNome = criarElemento("input", {
    name: "nome",
    type: "text",
    required: true,
    maxlength: 150,
    autocomplete: "name",
  });
  const inputEmail = criarElemento("input", {
    name: "email",
    type: "email",
    maxlength: 100,
    autocomplete: "email",
  });
  const inputTelefone = criarElemento("input", {
    name: "telefone",
    type: "tel",
    maxlength: 20,
    autocomplete: "tel",
  });

  const btnSalvar = criarElemento("button", {
    type: "submit",
    className: "btn-primario",
    textContent: "Salvar",
  });
  const btnCancelar = criarElemento("button", {
    type: "button",
    className: "btn-secundario",
    textContent: "Cancelar edição",
    hidden: true,
  });

  const form = criarElemento(
    "form",
    {},
    criarElemento("label", {}, "Nome *", inputNome),
    criarElemento("label", {}, "E-mail", inputEmail),
    criarElemento("label", {}, "Telefone", inputTelefone),
    criarElemento("div", { className: "acoes" }, btnSalvar, btnCancelar),
  );

  const painelForm = criarElemento("section", { className: "painel" }, tituloForm, msgForm, form);

  const msgLista = criarElemento("p", { role: "status", hidden: true });
  const lista = criarElemento("ul", { className: "lista-cartoes" });
  const painelLista = criarElemento(
    "section",
    {},
    criarElemento("h2", { textContent: "Doadores cadastrados" }),
    msgLista,
    lista,
  );

  app.replaceChildren(
    criarElemento("div", { className: "layout-pagina" }, painelForm, painelLista),
  );

  function sairDaEdicao() {
    idEmEdicao = null;
    tituloForm.textContent = "Novo doador";
    btnSalvar.textContent = "Salvar";
    btnCancelar.hidden = true;
    form.reset();
  }

  btnCancelar.addEventListener("click", () => {
    sairDaEdicao();
    limparMensagem(msgForm);
  });

  function cartaoDoador(doador) {
    const btnEditar = criarElemento("button", {
      type: "button",
      className: "btn-secundario",
      textContent: "Editar",
      onClick: () => {
        idEmEdicao = doador.id_doador;
        tituloForm.textContent = `Editando: ${doador.nome}`;
        btnSalvar.textContent = "Atualizar";
        btnCancelar.hidden = false;
        inputNome.value = doador.nome;
        inputEmail.value = doador.email ?? "";
        inputTelefone.value = doador.telefone ?? "";
        limparMensagem(msgForm);
        inputNome.focus();
      },
    });

    const btnExcluir = criarElemento("button", {
      type: "button",
      className: "btn-perigo",
      textContent: "Excluir",
      onClick: async () => {
        if (!window.confirm(`Deseja realmente excluir ${doador.nome}?`)) return;
        limparMensagem(msgLista);
        try {
          await excluirDoador(doador.id_doador);
          if (idEmEdicao === doador.id_doador) sairDaEdicao();
          mostrarMensagem(msgLista, `${doador.nome} foi excluído.`, "sucesso");
          await carregar();
        } catch (erro) {
          mostrarMensagem(msgLista, erro.message, "erro");
        }
      },
    });

    return criarElemento(
      "li",
      { className: "cartao" },
      criarElemento("strong", { textContent: doador.nome }),
      criarElemento("p", {
        className: "texto-suave",
        textContent: doador.email || "sem e-mail",
      }),
      criarElemento("p", {
        className: "texto-suave",
        textContent: doador.telefone || "sem telefone",
      }),
      criarElemento("div", { className: "acoes" }, btnEditar, btnExcluir),
    );
  }

  async function carregar() {
    lista.replaceChildren(
      criarElemento("li", { className: "texto-suave", textContent: "Carregando doadores..." }),
    );
    try {
      const doadores = await listarDoadores();
      if (doadores.length === 0) {
        lista.replaceChildren(
          criarElemento("li", {
            className: "texto-suave",
            textContent: "Nenhum doador cadastrado ainda.",
          }),
        );
        return;
      }
      lista.replaceChildren(...doadores.map(cartaoDoador));
    } catch (erro) {
      lista.replaceChildren();
      mostrarMensagem(msgLista, erro.message, "erro");
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    limparMensagem(msgForm);
    btnSalvar.disabled = true;

    const dados = Object.fromEntries(new FormData(form));
    try {
      if (idEmEdicao) {
        await editarDoador(idEmEdicao, dados);
        mostrarMensagem(msgForm, `${dados.nome.trim()} foi atualizado.`, "sucesso");
        sairDaEdicao();
      } else {
        await cadastrarDoador(dados);
        mostrarMensagem(msgForm, `${dados.nome.trim()} foi cadastrado.`, "sucesso");
        form.reset();
      }
      await carregar();
    } catch (erro) {
      mostrarMensagem(msgForm, erro.message, "erro");
    } finally {
      btnSalvar.disabled = false;
    }
  });

  await carregar();
}
