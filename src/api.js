async function requisitar(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      headers: { "Content-Type": "application/json", ...opcoes.headers },
      ...opcoes,
    });
  } catch {
    throw new Error("Sem conexão com o servidor. Verifique se a API está rodando.");
  }

  if (resposta.status === 204) return null;

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(dados?.erro || `Erro inesperado (${resposta.status})`);
  }

  return dados;
}

export const listarDoadores = () => requisitar("/doadores");

export const cadastrarDoador = (doador) =>
  requisitar("/doadores", { method: "POST", body: JSON.stringify(doador) });

export const editarDoador = (id, doador) =>
  requisitar(`/doadores/${id}`, { method: "PUT", body: JSON.stringify(doador) });

export const excluirDoador = (id) => requisitar(`/doadores/${id}`, { method: "DELETE" });

export const listarItens = () => requisitar("/itens");

export const listarDoacoes = () => requisitar("/doacoes");

export const registrarDoacao = (doacao) =>
  requisitar("/doacoes", { method: "POST", body: JSON.stringify(doacao) });
