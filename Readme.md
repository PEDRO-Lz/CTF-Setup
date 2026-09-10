## CTF_CTISM

Ambiente completo para desafios CTF (Capture The Flag) com backend Node.js, frontend React, MongoDB, automação de setup e distribuição de recursos para participantes.

Este projeto é um CTF simples, para abordar temas introdutórios de segurança na web.
As perguntas serão sobre flags distribuidas no servidor, que poderão ser pegas inspecionando o codigo fonte da página, fazendo o decode de Base64 no proprio terminal do navegador com `atob` ou usando ferramentas como `cyberchef`, perguntas sobre quantas portas o servidor tem abertas e quantos diretórios estão visíveis, incentivando o uso de ferramentas como `nmap` e `gobuster` para o desafio não ficar apenas no navegador. Além de incentivar o uso de forca bruta para descoberta de respostas nas rotas que não será implementado ratelimiter, demonstrando o uso de ferramentas como `Hydra` + `wordlists`.


## Estrutura do Projeto
```
CTF_CTISM/  
├── backend/  #API Node.js Express  
├── frontend/  #React (Vite)  
├── scripts/  #Scripts de automação, setup, MongoDB, listas  
├── setup.sh  #Script principal de automação do ambiente  
├── docker-compose.yml  #Arquivo Docker principal do projeto   
├── docker-composeNetdata.yml  #Arquivo docker Netdata (monitoramento)  
└── readme.md  
```

## Principais Funcionalidades

- **MongoDB Replica Set**: Banco seguro, inicialização automatizada, restore de dump.
- **Backend Node.js**: API RESTful, autenticação JWT, rate limit, rotas públicas, privadas para user/admin, controle de timer, usuários e validação de flags.
- **Segurança**: Certificados SSL, autenticação, rate limit, rotas lags protegidas.
- **Frontend React**: Interfaces para login, cadastro, ranking, submissão de flags, painel admin, desafio ``LoginAdmin``e telas de Parabéns/Tempo Acabou.
- **Automação de Setup**: Geração de certificados, scripts de automação e subida de containers com [Docker](https://www.docker.com/).
- **Monitoramento**: Dashboards e métricas do servidor em tempo real com [Netdata](https://www.netdata.cloud/).
- **Distribuição de Recursos**: Página `/setup` para download de scripts e listas para participantes.


---  

<details>
<summary><strong>MongoDB (clique para expandir)</strong></summary>

## scripts/mongo/mongodb.sh ##
! Este script é chamado automaticamente ao executar `./setup.sh` !


### O ambiente utiliza um script dedicado para provisionar e restaurar o banco MongoDB de forma totalmente automatizada. ###

- Cria diretório de dados persistente e ajusta permissões.
- Gera um keyfile seguro para ativar o Replica Set.
- Sobe o container MongoDB (autenticação, Replica Set, keyfile).
- Inicializa ou corrige o Replica Set usando o IP externo detectado.
- Aguarda o MongoDB se tornar PRIMARY antes de restaurar o dump.
- Restaura automaticamente o dump do banco (`ctfctism`).
- Exibe a string de conexão pronta para uso.
- Atualiza o arquivo `.env` do backend com a nova string de conexão.

**Dump utilizado:**  
`scripts/mongo/dump/ctfctism/`

**Exemplo de uso:**
```bash
cd scripts/mongo
chmod +x mongodb.sh
./mongodb.sh
```

</details>  

---

<details>
<summary><strong>Backend (clique para expandir)</strong></summary>
  
## Backend

**Stack:** Node.js, Express, Prisma, MongoDB, HTTPS

### Estrutura Backend
```
backend/
├── server.js           # Inicialização do servidor Express/HTTPS
├── package.json        # Dependências e scripts
├── Dockerfile          # Build do container backend
├── flags/              # Flags do CTF
├── keys/               # Certificados SSL
├── middlewares/        # Auth, rate limit, admin check
├── prisma/             # Schema e integração MongoDB
└── routes/             # Rotas: public, private, admin, flags, etc
```

### Principais Arquivos
- `server.js`: Inicializa HTTPS, importa middlewares e rotas
- `routes/`: Modularização das rotas (admin, flags, public, private, timer, gobusterRT)
- `middlewares/`: Autenticação, verificação admin, rate limiter
- `prisma/schema.prisma`: Schema do banco MongoDB

</details>  

---

<details>
<summary><strong>Frontend (clique para expandir)</strong></summary>


## Frontend

**Stack:** React (Vite), TailwindCSS, HTTPS

### Funcionalidades
- Telas de login, cadastro, ranking, envio de flags
- Painel admin, controle de timer, feedback de sucesso/erro
- Página `/setup` para download de scripts e listas
- Consumo da API backend via HTTPS

### Estrutura Frontend
```
frontend/
├── src/
│   ├── pages/          # Páginas React (Login, Cadastro, Ranking, Admin, etc)
│   ├── services/       # Consumo da API backend
│   └── assets/         # Imagens e recursos
├── public/             # Arquivos estáticos e setup
├── keys/               # Certificados SSL
├── Dockerfile          # Build do container frontend
├── package.json        # Dependências e scripts
└── vite.config.js      # Configuração do Vite
```

### Principais Arquivos
- `src/pages/`: Cada página do fluxo do CTF
- `src/services/api.js`: Configuração do axios para backend
- `public/setup/`: Arquivos para download pelos participantes
- `keys/`: Certificados SSL do frontend

---

</details>

---  

<details>
<summary><strong>Como Rodar o Projeto (clique para expandir)</strong></summary>

## setup.sh — Setup do Server

Este script automatiza a configuração do ambiente para o CTF, incluindo geração de certificados, criação de scripts para os usuários, limpeza de containers Docker e inicialização dos serviços.

### Funcionalidades

- **Geração de certificados SSL** para backend e frontend.
- **Distribuição automática das chaves**.
- **Geração do script `user-setup.sh`** com:
  - Instalação de utilitários para realização dos desafios.
  - Instalação do Go e Gobuster.
  - Instalação do certificado no sistema do usuário.
  - Cópia de listas de dicionários.
  - Configuração do `/etc/hosts`.
- **Cópia dos arquivos de setup** para o frontend (`frontend/public/setup`) para sere servidos em `https://frontend/setup`.
- **Execução do script de setup do MongoDB** (atualiza o `.env` do backend automático).
- **Subida dos containers backend, frontend e Netdata**.  

### Variáveis

- <b>IP</b>
  - `IP="192.168.0.84"`
  - IP usado no certificado SSL e para adicionar no `/etc/hosts` dos usuários.
  - Altere para o IP do servidor onde o CTF será hospedado.

- <b>CN</b>
  - `CN="&SARC2025"`
  - Nome simbólico (Common Name) do certificado SSL.

- <b>BACKEND_KEYS / FRONTEND_KEYS</b>
  - Diretórios onde as chaves/certificados SSL são salvos.


**No user-setup.sh gerado:**

- <b>HOST_IP</b>
  - IP do servidor para adicionar no `/etc/hosts` do usuário.

- <b>HOST_DNS</b>
  - Nome DNS simbólico para acesso via navegador (ex: `ctfctism.local`).

**No arquivo backend/.env:**

- **PORT**
  - Porta HTTPS em que o backend irá rodar.
  - Exemplo: `PORT=4433`

- **FRONT**
  - URL base do frontend para CORS e redirecionamentos.
  - Exemplo: `FRONT=https://IP:PORTA` (em caso da porta 443 não é necessário especificar)

- **JWT_SECRET**
  - Segredo usado para assinar e validar tokens JWT de autenticação.
  - Exemplo: `JWT_SECRET=segredojwt`
  - Altere para um valor forte e único em produção.

- **SENHA_ADMIN_FLAG**
  - Senha especial para desafio loginAdmin (uma senha da wordlist)
  - Exemplo: `SENHA_ADMIN_FLAG=0129`

- **DATABASE_URL**
  - String de conexão do MongoDB, incluindo usuário, senha, IP, porta, banco e replica set.
  - Exemplo:  
    `DATABASE_URL="mongodb://user:senha@IP:porta/bd?authSource=admin&replicaSet=rs0"`
  - O script atualiza automaticamente a string de conexão.

---

**No arquivo frontend/.env:**

- <b>VITE_API_URL</b>
  - Exemplo: `VITE_API_URL=https://192.168.0.84:4433`
  - Define o endpoint base do backend para o frontend e para a flag do console.
  - O script monta automaticamente o endpoint da flag como:  
    `https://IP:PORTA/console-flag`

---



## Para Usar:  
- Ter docker e docker-compose instalados.  
  
- **Caso não tenha:**
```bash
sudo apt update
sudo apt install -y docker.io docker-compose
sudo usermod -aG docker $USER
# Reinicie o terminal
```

### Execute o script com: 
```bash 
./setup.sh 
```bash  
**Caso precise de permissão para execução:**
```bash
chmod +x ./setup.sh
```

- ### O restore do banco por padrão tem usuários cadastrados:  
    Nick: ``admin``  
    Senha: ``admin``  

    Nick: ``user``  
    Senha: ``user``  

</details>  

---

<details>
<summary><strong>Usuários (clique para expandir)</strong></summary>

## user-setup.sh

Script para participantes do CTF. Automatiza a preparação do ambiente do usuário, instalando ferramentas necessárias, configurando certificados e listas, e facilitando o acesso ao ambiente.

### Funcionalidades

- Instala utilitários essenciais: `curl`, `wget`, `vim`, `nano`, `nmap`, `openssh-server`, `hydra`, `wireshark`.
- Instala o Go (1.22.3) e adiciona ao PATH.
- Instala o Gobuster via Go.
- Instala o certificado SSL do CTF no sistema do usuário.
- Copia listas de dicionários para o diretório do usuário.
- Adiciona o IP e DNS do servidor ao `/etc/hosts` para facilitar o acesso via navegador seguro.

### Exemplo de uso

```bash
chmod +x user-setup.sh
./user-setup.sh

```

</details>  

---

<details>
<summary><strong>Desafios/Flags (clique para expandir)</strong></summary>

### Os decodes de base64 podem ser feitos no proprio terminal do navegador com atob("base64aqui") ###
1 - Nome da Empresa Emissora do Certificado

2 - DevTools - Qual é o endereço do Backend? IP:PORTA

3 - Nmap - Quantas portas o servidor tem abertas?

4 - Código fonte - Decode Base64

5 - Código fonte/Console Navegador - Decode Base64 -> flagconsolenav() no console OU req direto com os headers ->
        curl -H "x-ctf-secret: s3cr3t_console" ENDEREÇODOBACKEND/console-flag


        gobuster dir -w combined_directories.txt -u ENDEREÇODOBACKEND -k -b 404,401
6 - Gobuster -  Robots.txt->/flagAQUI
7 - Gobuster -  Código de retorno HTTP 3333 e tamanho da pasta 33333 /tmpFolder

8 - DevTools - Cookie-flag

9 - Hydra - Para logar em /admin usar bruteforce em GET ENDEREÇODOBACKEND/admin:senha=<SENHA>
        hydra -l admin -P milw0rm-dictionary.txt 172.22.91.217 -s 4433 https-get-form '/admin:senha=^PASS^:ERRADO' -V


</details>  

---


## Resolução

**Parte 1**

<video src="https://github.com/PEDRO-Lz/CTF-Setup/raw/master/resoluP1.mp4" controls width="600"></video>

**Parte 2**

<video src="https://github.com/PEDRO-Lz/CTF-Setup/raw/master/resoluP2.mp4" controls width="600"></video>

**Parte 3 + Monitoramento**

<video src="https://github.com/PEDRO-Lz/CTF-Setup/raw/master/resoluP3.mp4" controls width="600"></video>