# Railway bu dosyayı kendiliğinden bulur (Settings › Root Directory: stok-okuyucu).
# Playwright'ın hazır görüntüsünde tarayıcı ve gerekli kütüphaneler kurulu gelir; sürüm package.json ile aynı olmalı.
FROM mcr.microsoft.com/playwright:v1.49.1-noble
ENV TZ=Europe/Istanbul NODE_ENV=production
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY okuyucu.mjs servis.mjs ./
USER pwuser
CMD ["node", "servis.mjs"]
