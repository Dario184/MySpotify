FROM node:20-slim

# System dependencies: build tools for better-sqlite3, ffmpeg, yt-dlp
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    ffmpeg \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install yt-dlp binary
RUN curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp \
    -o /usr/local/bin/yt-dlp \
    && chmod +x /usr/local/bin/yt-dlp

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

RUN mkdir -p downloads

ENV PORT=3001
ENV YT_DLP_PATH=/usr/local/bin/yt-dlp
ENV FFMPEG_DIR=/usr/bin

EXPOSE 3001

CMD ["node", "server.js"]
