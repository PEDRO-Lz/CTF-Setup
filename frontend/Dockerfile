FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

RUN apk add --no-cache libcap && setcap 'cap_net_bind_service=+ep' $(which node)

EXPOSE 443
CMD ["npm", "run", "dev"]