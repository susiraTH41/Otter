# เกมนากเก็บหอยบน Cloud Run (เว็บนิ่ง เสิร์ฟด้วย nginx ที่พอร์ต 8080)
FROM nginx:stable-alpine
COPY game/nginx.conf /etc/nginx/conf.d/default.conf
COPY game/index.html game/game.js game/walk.js game/model.js /usr/share/nginx/html/
EXPOSE 8080
