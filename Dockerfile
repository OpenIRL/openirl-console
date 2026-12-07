# OpenIRL management UI — production image (React Router, node:22-alpine).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY . .
# plugins-dist/<name>/ holds the plugin UI release.yml bakes in (one dir per
# plugin, see src/plugins/api.ts); without it the build is the plugin-free
# console.
RUN if [ -n "$(ls -A plugins-dist 2>/dev/null)" ]; then node scripts/link-plugins.mjs plugins-dist/*; fi \
 && npm run build && npm run check:client-bundle && npm prune --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY --from=build /app/package.json ./package.json
COPY server.mjs ./server.mjs
COPY server/requestLog.mjs ./server/requestLog.mjs
COPY server/trustedProxies.mjs ./server/trustedProxies.mjs
COPY LICENSE.md LICENSING.md /usr/share/licenses/openirl-console/
EXPOSE 3000
USER node
CMD ["node", "server.mjs", "./build/server/index.js"]
