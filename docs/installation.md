# Installation

Tapsi ist für das Heimnetz gedacht und hat keinen Login. Die Spielstände liegen in einem kleinen Postgres, das
mitinstalliert wird. Fällt es aus, lässt sich weiterspielen, die Sterne werden später nachgereicht.

## Docker Compose

Baut das Image aus dem Repository.

```sh
git clone https://github.com/Jaydee94/tapsi.git
cd tapsi
docker compose up -d --build
```

Tapsi läuft auf `http://<IP-des-Servers>:8080`. Ist der Port belegt, in `compose.yaml` die linke Zahl ändern.
Aktualisieren: `git pull && docker compose up -d --build`

Postgres ist nur für Tapsi erreichbar. Wer das Standardpasswort ändern will, setzt vor dem ersten Start
`POSTGRES_PASSWORD` in einer Datei `.env`. Achtung: `docker compose down -v` löscht die Spielstände.

## Kubernetes mit Helm

Version von der [Release-Seite](https://github.com/Jaydee94/tapsi/releases) ohne `v` einsetzen.

```sh
kubectl create secret generic tapsi-postgres --from-literal=password="$(openssl rand -hex 24)"

helm install tapsi oci://ghcr.io/jaydee94/charts/tapsi --version <version> \
  --set postgres.existingSecret=tapsi-postgres \
  --set ingress.enabled=true --set ingress.className=traefik --set ingress.host=tapsi.homeserver
```

Mit ArgoCD das Secret als SealedSecret anlegen. Ein Backup der Datenbank ist nicht dabei.

Alle Werte: [`charts/tapsi/values.yaml`](../charts/tapsi/values.yaml)

Solange die Pakete auf GHCR privat sind, brauchen Helm oder ArgoCD einen Login für `ghcr.io` und der
Cluster ein Pull-Secret, das über `imagePullSecrets` eingebunden wird.
