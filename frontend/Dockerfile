FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
# Rendered by the image's own entrypoint at startup. The filter keeps envsubst
# away from nginx's own $host / $scheme / $uri variables.
ENV API_UPSTREAM=backend:8080
ENV NGINX_ENVSUBST_FILTER=^API_UPSTREAM$
COPY nginx.default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
