FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

RUN mkdir -p reports

EXPOSE 4003

CMD ["node", "server.js"]
