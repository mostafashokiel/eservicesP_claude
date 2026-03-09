FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --production=false

COPY . .
ARG APP_NAME=citizen-portal
RUN npx nx build ${APP_NAME} --configuration=production

FROM nginx:1.25-alpine

COPY infra/docker/base/nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/dist/apps/${APP_NAME}/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
