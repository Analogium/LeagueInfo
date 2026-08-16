# LeagueInfo

Cocher les champions de League of Legends que l'on possède / joue / veut jouer.

Compte email + mot de passe (JWT), une grille de tous les champions, un clic pour
cocher ou décocher. C'est tout, pour l'instant.

## Stack

| Couche   | Techno                                              |
| -------- | --------------------------------------------------- |
| Frontend | React 19 + Vite + Tailwind CSS v4, servi par nginx   |
| Backend  | Java 21 + Spring Boot 3.5, Spring Security + JWT     |
| Base     | PostgreSQL 16, migrations Flyway                     |
| Runtime  | Docker Compose (3 conteneurs : `db`, `backend`, `frontend`) |

Les noms et icônes des champions viennent du CDN **Data Dragon** de Riot, récupérés
par le navigateur au chargement de la page. La base ne stocke que les identifiants
cochés par chaque utilisateur : le roster reste donc à jour sans rien à réimporter.

## Démarrage

```bash
cp .env.example .env
# Générer une clé de signature JWT (32 octets minimum, en base64) :
openssl rand -base64 48   # → à coller dans JWT_SECRET
docker compose up --build
```

- Application : <http://localhost:3000>
- API : <http://localhost:8080/api/health>

nginx proxifie `/api` vers le backend, donc le navigateur ne parle qu'à une seule
origine.

⚠️ Attention si tu sers l'app depuis un autre port ou un autre domaine : ajoute-le
à `CORS_ALLOWED_ORIGINS`. Les navigateurs envoient un en-tête `Origin` sur les
requêtes `POST`/`PUT`/`DELETE` **même en same-origin**, et Spring rejette en `403`
toute origine absente de la liste. Le symptôme est déroutant : les `GET` passent
(pas d'`Origin` dessus) et `curl` aussi, mais aucune écriture ne fonctionne depuis
le navigateur.

## Développement

Le backend et la base tournent dans Docker, le frontend en local avec le
rechargement à chaud :

```bash
docker compose up db backend
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Vite proxifie `/api` vers `localhost:8080`, et `CORS_ALLOWED_ORIGINS` autorise
déjà `http://localhost:5173` en plus de `http://localhost:3000`.

Tests backend (H2 en mémoire, aucun Docker requis) :

```bash
cd backend && mvn test
```

## API

| Méthode  | Route                          | Auth | Réponse |
| -------- | ------------------------------ | ---- | ------- |
| `POST`   | `/api/auth/register`           | —    | `201` `{ token, email, expiresInSeconds }` — `409` si l'email existe |
| `POST`   | `/api/auth/login`              | —    | `200` `{ token, email, expiresInSeconds }` — `401` si identifiants invalides |
| `GET`    | `/api/me`                      | JWT  | `{ id, email }` |
| `GET`    | `/api/me/champions`            | JWT  | `["Ahri", "Jinx"]` |
| `PUT`    | `/api/me/champions/{id}`       | JWT  | `204` — idempotent |
| `DELETE` | `/api/me/champions/{id}`       | JWT  | `204` — idempotent |

`{id}` est l'identifiant Data Dragon du champion (`Ahri`, `MonkeyKing`, `Kaisa`…).

Le token se transmet en `Authorization: Bearer <token>`.

## Schéma

```
users                     champion_selections
-----                     -------------------
id            bigserial   id           bigserial
email         unique      user_id      → users(id) ON DELETE CASCADE
password_hash bcrypt      champion_id  varchar(64)
created_at                created_at
                          unique (user_id, champion_id)
```

Décocher supprime la ligne, cocher la recrée — la contrainte d'unicité rend
l'opération sûre même en double-clic.

## Déploiement (VPS `srv1019093`)

L'app est déployée sur <https://leagueinfo.theolambert.dev>, intégrée au Compose
central `/home/lambert/apps/docker-compose.yml` (services `leagueinfo-backend` et
`leagueinfo-frontend`), derrière Traefik avec certificat Let's Encrypt DNS-01.

- Le backend n'est que sur le réseau `internal` : joignable uniquement par son nginx.
- Le SPA est sur `web`, routé par Traefik ; `API_UPSTREAM=leagueinfo-backend:8080`.
- Base `leagueinfo` dans le conteneur Postgres partagé, propriétaire `leagueinfo`.
- Secrets `LEAGUEINFO_DB_PASSWORD` et `LEAGUEINFO_JWT_SECRET` dans le `.env` partagé.

Redéployer après un changement de code :

```bash
rsync -az -e 'ssh -p 2222' --delete \
  --exclude node_modules --exclude dist --exclude target \
  backend frontend lambert@92.113.26.116:/home/lambert/apps/LeagueInfo/
ssh -p 2222 lambert@92.113.26.116 \
  'cd /home/lambert/apps && docker compose up -d --build leagueinfo-backend leagueinfo-frontend'
```

`docker compose up -d <services>` ne touche que ces deux services, pas les autres
apps du VPS.

## Configuration

Toutes les variables sont dans `.env` (voir `.env.example`) :
`POSTGRES_*`, `JWT_SECRET`, `JWT_EXPIRATION_SECONDS`, `CORS_ALLOWED_ORIGINS`,
`BACKEND_PORT`, `FRONTEND_PORT`.

`JWT_SECRET` est obligatoire : `docker compose up` échoue explicitement s'il est vide.
