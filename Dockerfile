FROM oven/bun:1-alpine
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
# Apply pending migrations, then start the server.
CMD ["sh", "-c", "bun src/db/migrate.ts && bun src/index.ts"]
