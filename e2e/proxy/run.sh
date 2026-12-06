#!/usr/bin/env bash
# The console image behind real reverse proxies, and reached directly.
#
# Two Docker networks: "internet" (203.0.113.0/24, a public documentation
# range) with the clients, and "internal" (10.89.0.0/24, private) with the
# console. The proxies sit in both. For every setup the test checks that
#   - a login over the proxy works (scheme and host reach the console),
#   - the session cookie is accepted afterwards,
#   - forged X-Forwarded-For values do not escape the login rate limit,
#   - another client behind the same proxy is still let in.
#
# Usage: e2e/proxy/run.sh            (KEEP=1 keeps the containers)
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
p=oirl-proxytest
image=$p-console
work=$(mktemp -d)

INTERNET=203.0.113
INTERNAL=10.89.0
CONSOLE_PUBLIC=$INTERNET.5
CLIENT_A=$INTERNET.10
CLIENT_B=$INTERNET.11
NGINX=$INTERNET.20
TRAEFIK=$INTERNET.30
CADDY=$INTERNET.40
PASSWORD=proxy-test-password

cleanup() {
    status=$?
    if [ "$status" -ne 0 ]; then
        echo "--- console log"
        docker logs $p-console 2>&1 | tail -30 || true
    fi
    if [ "${KEEP:-}" != 1 ]; then
        docker rm -f $p-console $p-nginx $p-traefik $p-caddy $p-a $p-b >/dev/null 2>&1 || true
        docker network rm $p-internet $p-internal >/dev/null 2>&1 || true
    fi
    rm -rf "$work"
    exit "$status"
}
trap cleanup EXIT

echo "==> image"
docker build -q -t $image "$root" >/dev/null

echo "==> certificate, password hash"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=console.test \
    -keyout "$work/key.pem" -out "$work/cert.pem" 2>/dev/null
chmod 644 "$work"/*.pem
hash=$(docker run --rm $image node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 4))" "$PASSWORD")

echo "==> networks, console, proxies, clients"
docker network create --subnet $INTERNET.0/24 $p-internet >/dev/null
docker network create --subnet $INTERNAL.0/24 $p-internal >/dev/null

# $1: TRUSTED_PROXIES for the console (may be empty).
start_console() {
    docker rm -f $p-console >/dev/null 2>&1 || true
    docker run -d --name $p-console --network $p-internal --ip $INTERNAL.5 \
        -e UI_PASSWORD_HASH="$hash" -e SESSION_SECRET=proxy-test -e RELAY_API_KEY=unused \
        -e RELAY_API_URL=http://127.0.0.1:9 -e RELAY_STATS_URL=http://127.0.0.1:9 \
        -e TRUSTED_PROXIES="$1" $image >/dev/null
    docker network connect --ip $CONSOLE_PUBLIC $p-internet $p-console
}
start_console ""

docker run -d --name $p-nginx --network $p-internal --ip $INTERNAL.20 \
    -v "$here/nginx.conf:/etc/nginx/conf.d/default.conf:ro" -v "$work:/certs:ro" \
    nginx:alpine >/dev/null
docker network connect --ip $NGINX $p-internet $p-nginx

docker run -d --name $p-traefik --network $p-internal --ip $INTERNAL.30 \
    -v "$here/traefik.yml:/etc/traefik/dynamic.yml:ro" \
    traefik:v3 \
    --entrypoints.websecure.address=:443 --entrypoints.ui.address=:8443 \
    --entrypoints.web.address=:80 --entrypoints.web.forwardedHeaders.trustedIPs=$INTERNAL.20 \
    --providers.file.filename=/etc/traefik/dynamic.yml >/dev/null
docker network connect --ip $TRAEFIK $p-internet $p-traefik

docker run -d --name $p-caddy --network $p-internal --ip $INTERNAL.40 \
    -v "$here/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2-alpine >/dev/null
docker network connect --ip $CADDY $p-internet $p-caddy

for c in a b; do
    ip=$CLIENT_A; [ $c = b ] && ip=$CLIENT_B
    docker run -d --name $p-$c --network $p-internet --ip "$ip" --entrypoint sleep curlimages/curl infinity >/dev/null
done

# curl from a client. $1 client (a|b), $2 base URL, $3 IP the host name
# resolves to, then extra curl arguments. Prints status code and Set-Cookie.
call() {
    local client=$1 base=$2 ip=$3
    shift 3
    local host port
    host=$(echo "$base" | sed -E 's#^[a-z]+://([^:/]+).*#\1#')
    port=$(echo "$base" | sed -E 's#^https?://[^:/]+:?([0-9]*).*#\1#')
    [ -z "$port" ] && { case $base in https:*) port=443 ;; *) port=80 ;; esac; }
    docker exec $p-$client curl -sk --max-time 10 --resolve "$host:$port:$ip" -o /dev/null -D - \
        -w '%{http_code}\n' "$@" | awk 'tolower($1)=="set-cookie:"{split($2,c,";");cookie=c[1]} END{print code" "cookie} {code=$1}'
}
login() { # client base ip password [extra curl args]
    local client=$1 base=$2 ip=$3 password=$4
    shift 4
    call "$client" "$base" "$ip" -X POST -H "Origin: $base" --data "password=$password" "$@" "$base/login"
}

failures=0
check() { # name expected actual
    if [ "$2" = "$3" ]; then
        echo "PASS  $1"
    else
        echo "FAIL  $1: expected $2, got $3"
        failures=$((failures + 1))
    fi
}

console_up() {
    [ "$(call a http://$CONSOLE_PUBLIC:3000 $CONSOLE_PUBLIC http://$CONSOLE_PUBLIC:3000/login | cut -d' ' -f1)" = 200 ]
}

restart_console() {
    docker restart $p-console >/dev/null
    for _ in $(seq 1 50); do
        console_up && return
        sleep 0.2
    done
    echo "console did not come back" >&2
    return 1
}

# $1 name, $2 base URL as the browser sees it, $3 IP it resolves to.
scenario() {
    local name=$1 base=$2 ip=$3 out code cookie
    restart_console

    out=$(login a "$base" "$ip" "$PASSWORD")
    code=${out%% *}
    cookie=${out#* }
    check "$name: login" 302 "$code"
    out=$(call a "$base" "$ip" -H "Cookie: $cookie" "$base/system")
    if [ "${out%% *}" = 302 ]; then
        check "$name: session accepted" "not 302" 302
    else
        check "$name: session accepted" ok ok
    fi

    for i in 1 2 3 4 5; do
        login a "$base" "$ip" wrong -H "X-Forwarded-For: 198.51.100.$i" -H "X-Real-IP: 198.51.100.$i" \
            -H "X-OpenIRL-Client-Address: 198.51.100.$i" >/dev/null
    done
    out=$(login a "$base" "$ip" "$PASSWORD" -H "X-Forwarded-For: 198.51.100.99")
    check "$name: forged X-Forwarded-For stays rate-limited" 429 "${out%% *}"
    out=$(login b "$base" "$ip" "$PASSWORD")
    check "$name: another client still signs in" 302 "${out%% *}"
}

for _ in $(seq 1 50); do
    console_up && break
    sleep 0.2
done

echo "==> tests"
scenario "direct" "http://$CONSOLE_PUBLIC:3000" "$CONSOLE_PUBLIC"
restart_console
out=$(login a "http://$CONSOLE_PUBLIC:3000" "$CONSOLE_PUBLIC" "$PASSWORD" -H "X-Forwarded-Proto: https" -H "X-Forwarded-Host: evil.example")
check "direct: forged X-Forwarded-Proto/Host are ignored" 302 "${out%% *}"
scenario "nginx :443" "https://console.test" "$NGINX"
scenario "nginx :8443" "https://console.test:8443" "$NGINX"
scenario "traefik :443 (Coolify)" "https://console.test" "$TRAEFIK"
scenario "traefik :8443 (Relay stack UI port)" "https://console.test:8443" "$TRAEFIK"
scenario "caddy :443 (Coolify)" "https://console.test" "$CADDY"
scenario "nginx -> traefik" "https://console.test:9443" "$NGINX"

# A proxy on a public address is not trusted unless listed: the console sees
# http while the browser sends an https origin.
restart_console
out=$(login a "https://console.test:10443" "$NGINX" "$PASSWORD")
check "nginx over the public network, not listed: login refused" 400 "${out%% *}"

echo "==> TRUSTED_PROXIES=$INTERNET.16/28 (the nginx's public address)"
start_console "$INTERNET.16/28"
scenario "nginx over the public network, listed as CIDR" "https://console.test:10443" "$NGINX"
scenario "direct, with the list set" "http://$CONSOLE_PUBLIC:3000" "$CONSOLE_PUBLIC"

out=$(docker run --rm -e UI_PASSWORD_HASH=x -e SESSION_SECRET=x -e RELAY_API_KEY=x \
    -e TRUSTED_PROXIES="10.0.0.1, proxy.example" $image 2>&1 >/dev/null; echo "exit $?")
check "invalid TRUSTED_PROXIES stops the start" "exit 1" "$(echo "$out" | tail -1)"
check "invalid TRUSTED_PROXIES names the entry" yes "$(echo "$out" | grep -q 'TRUSTED_PROXIES: "proxy.example"' && echo yes || echo no)"

if [ "$failures" -ne 0 ]; then
    echo "$failures check(s) failed"
    exit 1
fi
echo "all checks passed"
