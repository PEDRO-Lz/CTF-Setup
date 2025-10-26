#!/bin/bash

set -e

MONGO_CONTAINER="mongodb"
MONGO_VERSION="7"
MONGO_PORT="27017"
DATA_DIR="/opt/mongodb_data"
KEYFILE_PATH="$(pwd)/scripts/mongo/mongod-keyfile"
MONGO_USER="ctfadmin"
MONGO_PASS="asuy1273wjasj019"
REPLSET="rs0"

echo "==== MongoDB Docker Setup ===="

echo "[1/7] Criando diretório de dados..."
sudo mkdir -p $DATA_DIR
sudo chown 999:999 $DATA_DIR

echo "[2/7] Gerando keyFile seguro para replica set..."
rm -f $KEYFILE_PATH
openssl rand -base64 756 | tr -d '\n' > $KEYFILE_PATH
chmod 600 $KEYFILE_PATH
sudo chown 999:999 $KEYFILE_PATH
echo "Keyfile criado em $KEYFILE_PATH"

echo "[3/7] Removendo container antigo se existir..."
sudo docker rm -f $MONGO_CONTAINER 2>/dev/null || true

echo "[4/7] Subindo container MongoDB com autenticação, replica set e porta exposta..."
sudo docker run -d --restart=always \
  --name $MONGO_CONTAINER \
  -p 27017:27017 \
  -v $DATA_DIR:/data/db \
  -v $KEYFILE_PATH:/etc/mongod-keyfile \
  -e MONGO_INITDB_ROOT_USERNAME=$MONGO_USER \
  -e MONGO_INITDB_ROOT_PASSWORD="$MONGO_PASS" \
  mongo:$MONGO_VERSION --replSet $REPLSET --keyFile /etc/mongod-keyfile

echo "[5/7] Aguardando MongoDB iniciar..."
sleep 10

HOST_IP=$(ip -4 addr show | awk '/inet / && $2 !~ /^127/ && $2 !~ /^172\\./ {print $2}' | cut -d/ -f1 | head -n1)
echo "IP externo detectado: $HOST_IP"

# Inicia o replica set sem autenticação (primeira vez)
sudo docker exec -i $MONGO_CONTAINER mongosh --host localhost --eval "
try {
  var cfg = {
    _id: '$REPLSET',
    members: [{_id: 0, host: '$HOST_IP:$MONGO_PORT'}]
  };
  rs.initiate(cfg);
} catch(e) {}
" || true

echo "[7/7] Inicializando ou corrigindo Replica Set..."
sudo docker exec -i $MONGO_CONTAINER mongosh --host localhost -u $MONGO_USER -p "$MONGO_PASS" --authenticationDatabase admin --eval "
try {
  var cfg = {
    _id: '$REPLSET',
    members: [{_id: 0, host: '$HOST_IP:$MONGO_PORT'}]
  };
  if (!rs.status().ok || rs.status().members[0].name !== '$HOST_IP:$MONGO_PORT') {
    rs.initiate(cfg);
  } else {
    rs.reconfig(cfg, {force: true});
  }
} catch(e) {
  try { rs.reconfig({_id: '$REPLSET', members: [{_id: 0, host: '$HOST_IP:$MONGO_PORT'}]}, {force: true}); } catch(e2) {}
}
" || true

# Aguarda o MongoDB se tornar PRIMARY antes do restore
echo "[8/8] Aguardando MongoDB se tornar PRIMARY..."
for i in {1..12}; do
  IS_PRIMARY=$(sudo docker exec -i $MONGO_CONTAINER mongosh --quiet --host localhost -u $MONGO_USER -p "$MONGO_PASS" --authenticationDatabase admin --eval "rs.isMaster().ismaster" 2>/dev/null | grep true || true)
  if [ "$IS_PRIMARY" != "" ]; then
    echo "MongoDB está PRIMARY, prosseguindo com o restore."
    break
  fi
  echo "Aguardando estado PRIMARY... ($i/12)"
  sleep 1
done

echo "[8/8] Restaurando dump do banco (ctfctism)..."
PARENT_DUMP_DIR="$(pwd)/scripts/mongo/dump/ctfctism"
if [ -d "$PARENT_DUMP_DIR/ctfctism" ]; then
  sudo docker cp "$PARENT_DUMP_DIR" $MONGO_CONTAINER:/tmp/
  sudo docker exec -i $MONGO_CONTAINER mongorestore --drop -u $MONGO_USER -p "$MONGO_PASS" --authenticationDatabase admin --nsInclude=ctfctism.* --dir=/tmp/ctfctism
else
  echo "Diretório de dump não encontrado: $PARENT_DUMP_DIR/ctfctism"
fi

echo ""
echo "Banco restaurado: ctfctism"
echo "==== MongoDB Docker PRONTO! ===="
echo "String de conexão:"
echo "mongodb://$MONGO_USER:$MONGO_PASS@$HOST_IP:$MONGO_PORT/ctfctism?authSource=admin&replicaSet=$REPLSET"

# Atualizando o arquivo .env do backend com a string de conexão
ENV_FILE="$(pwd)/backend/.env"
sed -i '/^DATABASE_URL=/d' "$ENV_FILE" 2>/dev/null || true
echo >> "$ENV_FILE"
echo "DATABASE_URL=\"mongodb://$MONGO_USER:$MONGO_PASS@$HOST_IP:$MONGO_PORT/ctfctism?authSource=admin&replicaSet=$REPLSET\"" >> "$ENV_FILE"