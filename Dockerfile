FROM oven/bun:canary AS builder

WORKDIR /app
COPY package.json bun.lock ./

RUN bun install --frozen-lockfile
COPY . .

RUN bun run build

FROM oven/bun:canary-slim AS runner

LABEL org.opencontainers.image.title="SerenityJS API Service" \
      org.opencontainers.image.description="Rest API Service for SerenityJS." \
      org.opencontainers.image.version="1.0.0" \
      org.opencontainers.image.authors="SerenityJS <info@serenityjs.com>" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.url="https://github.com/SerenityJS/api-service" \
      org.opencontainers.image.documentation="https://github.com/SerenityJS/api-service" \
      org.opencontainers.image.source="https://github.com/SerenityJS/api-service"

WORKDIR /app
ENV NODE_ENV=production
ARG APP_PORT=${APP_PORT:-3000}

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/bun.lock ./bun.lock

EXPOSE ${APP_PORT}
CMD ["bun", "run", "start"]
