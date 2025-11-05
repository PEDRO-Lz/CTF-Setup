#!/bin/bash

set -e

IP="192.168.0.202"
CN="&SARC2025"
CONFIG="scripts/openssl.cnf"
BACKEND_KEYS="backend/keys"
FRONTEND_KEYS="frontend/keys"

# Cria o arquivo de configuração do OpenSSL
cat > $CONFIG <<EOF
[req]
distinguished_name = req_distinguished_name
x509_extensions = v3_req
prompt = no

[req_distinguished_name]
CN = $CN

[v3_req]
subjectAltName = @alt_names

[alt_names]
IP.1 = $IP
EOF

# Gera o certificado e a chave
openssl req -x509 -nodes -days 30 -newkey rsa:2048 \
    -keyout "$BACKEND_KEYS/key.pem" -out "$BACKEND_KEYS/cert.pem" -config $CONFIG

echo "Certificado gerado em: $BACKEND_KEYS/cert.pem"
echo "Chave privada gerada em: $BACKEND_KEYS/key.pem"
cp "$BACKEND_KEYS/key.pem" "$FRONTEND_KEYS/key.pem"
cp "$BACKEND_KEYS/cert.pem" "$FRONTEND_KEYS/cert.pem"
echo "Chaves copiadas para backend/keys e frontend/keys."


# Gera o user-setup.sh com o certificado
cat > scripts/user-setup.sh <<EOF
#!/bin/bash

set -e

LISTS_PATH="lists"
HOME_TARGET=~/
HOST_IP="$IP"
HOST_DNS="ctfctism.local"

echo "[*] Atualizando sistema..."
sudo apt update

echo "[*] Instalando utilitários básicos (curl, wget, vim, nano, nmap, openssh-server, hydra, wireshark)..."
sudo apt install -y curl wget vim nano nmap openssh-server hydra wireshark

echo "[*] Instalando Go 1.22.3..."
wget https://go.dev/dl/go1.22.3.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.22.3.linux-amd64.tar.gz
rm go1.22.3.linux-amd64.tar.gz

echo "[*] Configurando PATH para Go..."
if ! grep -q "/usr/local/go/bin" ~/.bashrc; then
    echo 'export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin' >> ~/.bashrc
fi
export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin

echo "[*] Instalando Gobuster via Go..."
go install github.com/OJ/gobuster/v3@latest

echo "[*] Instalação concluída!"
echo "Obs: Para acessar o Gobuster, recarregue o bash com 'source ~/.bashrc' ou abra um novo terminal."

echo "[*] Escrevendo certificado temporário..."
cat > /tmp/ctfctism-cert.pem <<'CERTEND'
EOF

cat "$BACKEND_KEYS/cert.pem" >> scripts/user-setup.sh

cat >> scripts/user-setup.sh <<EOF
CERTEND

sudo cp /tmp/ctfctism-cert.pem /usr/local/share/ca-certificates/ctfctism-cert.crt
sudo update-ca-certificates

echo "[*] Copiando listas para \$HOME_TARGET..."
cp "\$LISTS_PATH"/* "\$HOME_TARGET/"

echo "[*] Adicionando \$HOST_IP \$HOST_DNS ao /etc/hosts..."
if ! grep -q "$HOST_DNS" /etc/hosts; then
    echo "$HOST_IP $HOST_DNS" | sudo tee -a /etc/hosts > /dev/null
    echo "[*] Entrada adicionada ao /etc/hosts com sucesso!"
else
    echo "Entrada já existe em /etc/hosts."
fi

echo "[*] Pronto! Agora você pode acessar pelo navegador: https://\$HOST_DNS"
EOF

chmod +x scripts/user-setup.sh
cp scripts/user-setup.sh -r scripts/lists/ frontend/public/setup

# ./scripts/mongo/mongodb.sh

docker-compose down -v --remove-orphans
docker-compose up --build -d

echo "Aguardando o Vite dev server iniciar..."
until docker exec ctf-setup_frontend_1 pgrep -f "vite" >/dev/null 2>&1; do
  sleep 1
done

BACKEND_URL="$(grep VITE_API_URL frontend/.env | cut -d'=' -f2)/console-flag"
docker exec ctf-setup_frontend_1 sh -c "\
BASE64_URL=\$(node -e \"console.log(Buffer.from('$BACKEND_URL').toString('base64'))\"); \
sed -i \"s|atob(\\\"\\\")|atob(\\\"\$BASE64_URL\\\")|g\" /app/index.html"

docker-compose -f scripts/docker-composeNetdata.yml up -d
