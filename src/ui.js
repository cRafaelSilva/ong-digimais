export function criarElemento(tag, opcoes = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [chave, valor] of Object.entries(opcoes)) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (chave === "className") el.className = valor;
    else if (chave === "textContent") el.textContent = valor;
    else if (chave.startsWith("on") && typeof valor === "function") {
      el.addEventListener(chave.slice(2).toLowerCase(), valor);
    } else {
      el.setAttribute(chave, valor === true ? "" : String(valor));
    }
  }
  for (const filho of filhos) {
    if (filho !== null && filho !== undefined) el.append(filho);
  }
  return el;
}

export function mostrarMensagem(container, texto, tipo = "sucesso") {
  container.className = `mensagem mensagem-${tipo}`;
  container.textContent = texto;
  container.hidden = false;
}

export function limparMensagem(container) {
  container.textContent = "";
  container.hidden = true;
}

export function formatarData(dataIso) {
  if (!dataIso) return "";
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function dataHojeIso() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}
