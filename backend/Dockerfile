FROM node:18-alpine

# html-pdf-node (Puppeteer/Chromium) uchun kerakli tizim kutubxonalari
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    font-noto \
    font-noto-cjk \
    && rm -rf /var/cache/apk/*

# Puppeteer o'z Chromium'ini yuklamasin — tizimnikidan foydalansin
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY src ./src

# Render PORT env o'zgaruvchisini ishlatadi (default: 3001)
EXPOSE 3001

CMD ["node", "src/app.js"]
