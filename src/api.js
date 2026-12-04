const CHAVE_TOKEN = "ongdigimais_token";
const CHAVE_NOME = "ongdigimais_usuario";

export function lerToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function lerNomeUsuario() {
  return localStorage.getItem(CHAVE_NOME);
}

export function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_NOME);
}

async function requisitar(caminho, opcoes = {}) {
  const headers = { ...opcoes.headers };
  if (opcoes.body) {
    headers["Content-Type"] = "application/json";
  }

  const token = lerToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, { ...opcoes, headers });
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

export async function entrar(email, senha) {
  const dados = await requisitar("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
  localStorage.setItem(CHAVE_TOKEN, dados.token);
  localStorage.setItem(CHAVE_NOME, dados.usuario.nome);
  return dados.usuario;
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
