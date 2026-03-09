FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx nx build citizen-portal --configuration=production

FROM nginx:1.25-alpine

COPY apps/citizen-portal/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/apps/citizen-portal/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
