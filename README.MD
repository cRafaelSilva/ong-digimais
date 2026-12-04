# Ong-DigiMais

Sistema web e API REST para gestão de doações, doadores e catálogo de itens da ONG **Ong-DigiMais**.  
Projeto Integrador Extensionista II · Análise e Desenvolvimento de Sistemas (ADS).

Cadastro de doadores, registro de doações com múltiplos itens e autenticação de voluntários com JWT.

## Tecnologias

- **Frontend:** Vite+ (Vanilla JS)
- **Backend:** Node.js + Express (com `bcryptjs` e `jsonwebtoken`)
- **Banco de Dados:** MySQL 8 (`mysql2`)

## Pré-requisitos

- Node.js 22 ou mais recente
- [Vite+](https://viteplus.dev/guide/) (comando `vp`)
- MySQL 8 (local ou via Docker)
- Git

## Como rodar

1. Clone o repositório e entre na pasta:

```bash
git clone https://github.com/cRafaelSilva/ong-digimais.git
cd ong-digimais
```

2. Instale as dependências:

```bash
vp install
```

3. Crie o banco e popule os dados iniciais:

- **Usando Docker:**

```bash
docker run --name mysql-ongdigimais -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8
docker exec -i mysql-ongdigimais mysql -u root -proot < database/schema.sql
docker exec -i mysql-ongdigimais mysql -u root -proot < database/seed.sql
```

- **Usando MySQL local (`mysql -u root -p`):**

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

4. Copie `.env.example` para `.env` e preencha a senha do banco (`DB_PASSWORD`) e o segredo do token (`JWT_SECRET`):

```bash
cp .env.example .env
```

*(No Windows / PowerShell: `Copy-Item .env.example .env`)*

Para gerar um `JWT_SECRET` seguro:

```bash
node -e "console.log(crypto.randomBytes(32).toString('hex'))"
```

5. Em um terminal, inicie a API:

```bash
vp run api
```

6. Em outro terminal, inicie o frontend:

```bash
vp dev
```

7. Acesse `http://localhost:5173` no navegador e entre com o usuário de demonstração abaixo.

## Usuário de demonstração

| E-mail | Senha |
| --- | --- |
| `voluntario@exemplo.com` | `conectadoa123` |

Para trocar a senha, gere um novo hash com `node server/gerar-hash.js NOVA_SENHA` e substitua o valor de `senha_hash` no `database/seed.sql`.

## Variáveis de ambiente

| Variável | Para que serve |
| --- | --- |
| `PORT` | Porta da API (padrão `3000`) |
| `DB_HOST`, `DB_PORT` | Endereço e porta do banco (use `127.0.0.1`) |
| `DB_USER`, `DB_PASSWORD` | Usuário e senha do MySQL |
| `DB_NAME` | Nome do banco (`ongdigimais`) |
| `JWT_SECRET` | Segredo que assina os tokens de login |
| `JWT_EXPIRES_IN` | Validade do token (padrão `8h`) |

## Rotas da API

| Método | Rota | Token? | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Não | Verifica status da API e conexão com o banco |
| `POST` | `/api/auth/login` | Não | Autentica o voluntário e devolve o token JWT |
| `GET`, `POST` | `/api/doadores` | Sim | Lista ou cadastra doadores |
| `GET`, `PUT`, `DELETE` | `/api/doadores/:id` | Sim | Consulta, edita ou remove um doador (sem doações vinculadas) |
| `GET` | `/api/itens` | Sim | Lista o catálogo de itens com categoria |
| `GET`, `POST` | `/api/doacoes` | Sim | Lista ou registra doações com itens (em transação) |

## Backup do banco

Para gerar o backup:

```bash
mysqldump -u root -p ongdigimais > backup.sql
```

Para restaurar em um banco vazio:

```bash
mysql -u root -p ongdigimais < backup.sql
```

*(No PowerShell: `Get-Content backup.sql | mysql -u root -p ongdigimais`)*

## Estrutura

- `database/` — `schema.sql` e `seed.sql`
- `server/` — API Express (`index.js`, `db.js`, `auth.js`, `validacao.js`, `gerar-hash.js`, `routes/`)
- `src/` — Frontend SPA (`main.js`, `api.js`, `ui.js`, `pages/`, `style.css`)
