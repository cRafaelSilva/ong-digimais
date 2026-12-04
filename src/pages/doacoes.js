import { listarDoacoes, listarDoadores, listarItens, registrarDoacao } from "../api.js";
import {
  criarElemento,
  dataHojeIso,
  formatarData,
  limparMensagem,
  mostrarMensagem,
} from "../ui.js";

export async function renderizarDoacoes(app) {
  app.replaceChildren(
    criarElemento("p", { className: "texto-suave", textContent: "Carregando doações..." }),
  );

  let doadores = [];
  let catalogo = [];
  let doacoes = [];

  try {
    [doadores, catalogo, doacoes] = await Promise.all([
      listarDoadores(),
      listarItens(),
      listarDoacoes(),
    ]);
  } catch (erro) {
    const aviso = criarElemento("p", { role: "status" });
    mostrarMensagem(aviso, erro.message, "erro");
    app.replaceChildren(aviso);
    return;
  }

  const msgForm = criarElemento("p", { role: "status", hidden: true });
  const selectDoador = criarElemento(
    "select",
    { name: "id_doador", required: true },
    criarElemento("option", { value: "", textContent: "Selecione um doador..." }),
    ...doadores.map((d) => criarElemento("option", { value: d.id_doador, textContent: d.nome })),
  );

  const inputData = criarElemento("input", {
    name: "data_doacao",
    type: "date",
    required: true,
    value: dataHojeIso(),
  });

  const inputObs = criarElemento("input", {
    name: "observacao",
    type: "text",
    maxlength: 255,
  });

  const containerItens = criarElemento("div", { className: "acoes" });
  containerItens.style.flexDirection = "column";

  function criarLinhaItem() {
    const selectItem = criarElemento(
      "select",
      { name: "id_item", required: true },
      criarElemento("option", { value: "", textContent: "Selecione um item..." }),
      ...catalogo.map((i) =>
        criarElemento("option", {
          value: i.id_item,
          textContent: `${i.nome} (${i.unidade}) · ${i.categoria}`,
        }),
      ),
    );

    const inputQtd = criarElemento("input", {
      name: "quantidade",
      type: "number",
      min: 1,
      required: true,
      value: 1,
    });

    const linha = criarElemento("div", { className: "linha-item" });
    const btnRemover = criarElemento("button", {
      type: "button",
      className: "btn-perigo",
      textContent: "Remover",
      onClick: () => {
        if (containerItens.children.length > 1) linha.remove();
      },
    });

    linha.append(
      criarElemento("label", {}, "Item *", selectItem),
      criarElemento("label", {}, "Qtd *", inputQtd),
      btnRemover,
    );
    return linha;
  }

  containerItens.append(criarLinhaItem());

  const btnAdicionarItem = criarElemento("button", {
    type: "button",
    className: "btn-secundario",
    textContent: "+ Adicionar item",
    onClick: () => containerItens.append(criarLinhaItem()),
  });

  const btnSalvar = criarElemento("button", {
    type: "submit",
    className: "btn-primario",
    textContent: "Registrar doação",
    disabled: doadores.length === 0,
  });

  if (doadores.length === 0) {
    mostrarMensagem(
      msgForm,
      "Cadastre pelo menos um doador antes de registrar uma doação.",
      "erro",
    );
  }

  const form = criarElemento(
    "form",
    {},
    criarElemento("label", {}, "Doador *", selectDoador),
    criarElemento("label", {}, "Data da doação *", inputData),
    criarElemento("label", {}, "Observação", inputObs),
    criarElemento(
      "fieldset",
      {},
      criarElemento("legend", { textContent: "Itens da doação" }),
      containerItens,
      btnAdicionarItem,
    ),
    btnSalvar,
  );

  const painelForm = criarElemento(
    "section",
    { className: "painel" },
    criarElemento("h2", { textContent: "Registrar doação" }),
    msgForm,
    form,
  );

  const msgLista = criarElemento("p", { role: "status", hidden: true });
  const lista = criarElemento("ul", { className: "lista-cartoes" });
  const painelLista = criarElemento(
    "section",
    {},
    criarElemento("h2", { textContent: "Doações registradas" }),
    msgLista,
    lista,
  );

  app.replaceChildren(
    criarElemento("div", { className: "layout-pagina" }, painelForm, painelLista),
  );

  function cartaoDoacao(doacao) {
    const listaItens = criarElemento(
      "ul",
      {},
      ...doacao.itens.map((item) =>
        criarElemento("li", {
          textContent: `${item.quantidade}x ${item.nome} (${item.unidade})`,
        }),
      ),
    );

    return criarElemento(
      "li",
      { className: "cartao" },
      criarElemento(
        "div",
        { className: "cartao-topo" },
        criarElemento("strong", { textContent: doacao.doador.nome }),
        criarElemento("time", {
          dateTime: doacao.data_doacao,
          className: "texto-suave",
          textContent: formatarData(doacao.data_doacao),
        }),
      ),
      doacao.observacao
        ? criarElemento("p", { className: "texto-suave", textContent: doacao.observacao })
        : null,
      listaItens,
    );
  }

  function desenharLista(dados) {
    if (dados.length === 0) {
      lista.replaceChildren(
        criarElemento("li", {
          className: "texto-suave",
          textContent: "Nenhuma doação registrada ainda.",
        }),
      );
      return;
    }
    lista.replaceChildren(...dados.map(cartaoDoacao));
  }

  async function recarregarDoacoes() {
    try {
      const atualizadas = await listarDoacoes();
      desenharLista(atualizadas);
    } catch (erro) {
      mostrarMensagem(msgLista, erro.message, "erro");
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    limparMensagem(msgForm);
    btnSalvar.disabled = true;

    const itens = [...containerItens.querySelectorAll(".linha-item")].map((linha) => ({
      id_item: Number(linha.querySelector('select[name="id_item"]').value),
      quantidade: Number(linha.querySelector('input[name="quantidade"]').value),
    }));

    const payload = {
      id_doador: Number(selectDoador.value),
      data_doacao: inputData.value,
      observacao: inputObs.value.trim() || null,
      itens,
    };

    try {
      await registrarDoacao(payload);
      mostrarMensagem(msgForm, "Doação registrada com sucesso.", "sucesso");
      form.reset();
      inputData.value = dataHojeIso();
      containerItens.replaceChildren(criarLinhaItem());
      await recarregarDoacoes();
    } catch (erro) {
      mostrarMensagem(msgForm, erro.message, "erro");
    } finally {
      btnSalvar.disabled = false;
    }
  });

  desenharLista(doacoes);
}
