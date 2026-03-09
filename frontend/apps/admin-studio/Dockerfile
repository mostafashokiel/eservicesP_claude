FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx nx build admin-studio --configuration=production

FROM nginx:1.25-alpine

COPY apps/admin-studio/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/apps/admin-studio/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
