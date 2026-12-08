#!/bin/sh
# Runs from the nginx image's /docker-entrypoint.d before nginx starts.
# 1) Writes runtime config for the SPA. 2) Renders the nginx site config (PORT, BACKEND_URL, resolver, CSP).
set -eu

json_escape() { printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'; }

cat > /usr/share/nginx/html/config.js <<JS
window.__APP_CONFIG__ = {
  apiBaseUrl: "$(json_escape "${API_BASE_URL:-}")",
  supabaseUrl: "$(json_escape "${SUPABASE_URL:-}")",
  supabaseAnonKey: "$(json_escape "${SUPABASE_ANON_KEY:-}")",
  authMode: "$(json_escape "${AUTH_MODE:-supabase}")",
  contactEmail: "$(json_escape "${CONTACT_EMAIL:-}")"
};
JS

# DNS resolver for runtime resolution of BACKEND_URL (e.g. Railway private DNS, IPv6-capable).
RESOLVER="$(awk '/^nameserver/ { print $2; exit }' /etc/resolv.conf)"
case "$RESOLVER" in
  *:*) RESOLVER="[$RESOLVER]" ;;
esac
export RESOLVER="${RESOLVER:-127.0.0.11}"

# CSP connect-src: self, the API origin when on another domain, and Supabase Auth.
CONNECT_SRC="'self'"
[ -n "${API_BASE_URL:-}" ] && CONNECT_SRC="$CONNECT_SRC ${API_BASE_URL}"
[ -n "${SUPABASE_URL:-}" ] && CONNECT_SRC="$CONNECT_SRC ${SUPABASE_URL}"
export CONNECT_SRC
export PORT="${PORT:-8080}"
export BACKEND_URL="${BACKEND_URL:-http://backend:8000}"

envsubst '${PORT} ${BACKEND_URL} ${RESOLVER} ${CONNECT_SRC}' \
  < /etc/nginx/app-site.conf.template > /etc/nginx/conf.d/site.conf
echo "app-config: listening on ${PORT}, proxying /api to ${BACKEND_URL}"
