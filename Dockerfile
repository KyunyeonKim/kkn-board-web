# ---------- 1) Build ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- 2) Serve ----------
FROM nginx:1.27-alpine
# /api 요청을 넘길 백엔드 주소 (컨테이너 실행 시 -e BACKEND_URL=... 로 변경 가능)
ENV BACKEND_URL=http://kky-board-api:8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
