FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx nx build officer-dashboard --configuration=production

FROM nginx:1.25-alpine

COPY apps/officer-dashboard/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/apps/officer-dashboard/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
