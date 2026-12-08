# ---- build ----
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# Vendored local packages (e.g. @octonote/octodraw tarball) must exist before npm ci.
COPY vendor ./vendor
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# ---- serve ----
FROM nginx:1.27-alpine
# gettext provides envsubst (already in the nginx image); remove the default site.
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/app-site.conf.template
COPY docker-entrypoint.sh /docker-entrypoint.d/40-app-config.sh
COPY --from=build /app/dist /usr/share/nginx/html
RUN chmod +x /docker-entrypoint.d/40-app-config.sh \
 && chown -R nginx:nginx /usr/share/nginx/html /etc/nginx/conf.d /var/cache/nginx

ENV PORT=8080 \
    BACKEND_URL=http://backend:8000 \
    API_BASE_URL="" \
    SUPABASE_URL="" \
    SUPABASE_ANON_KEY="" \
    AUTH_MODE=supabase \
    CONTACT_EMAIL=""
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" >/dev/null || exit 1
