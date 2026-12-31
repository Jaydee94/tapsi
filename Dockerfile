# Alles läuft beim Bau nativ, das Ergebnis ist reines JavaScript. Deshalb braucht arm64 kein QEMU.
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
LABEL org.opencontainers.image.source="https://github.com/Jaydee94/tapsi"
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY server ./server
USER 1000
EXPOSE 8080
CMD ["node", "server/main.ts"]
