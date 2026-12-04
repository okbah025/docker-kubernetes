FROM node

WORKDIR /app

COPY package.json .

RUN npm install

ARG DEFAULT_PORT 3000

ENV PORT=3000

EXPOSE ${PORT}

COPY . .

CMD ["node", "app.js"]