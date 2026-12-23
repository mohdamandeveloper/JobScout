
# =====================================
# Stage 1: Build Angular Application
# =====================================

FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

# Build Angular application
RUN npm run build

# Locate Angular's actual browser output directory
RUN INDEX_PATH=$(find /app/dist -type f -name index.html \
    -not -path '*/server/*' -print -quit) \
    && test -n "$INDEX_PATH" \
    && BUILD_DIR=$(dirname "$INDEX_PATH") \
    && mkdir -p /app/angular-output \
    && cp -a "$BUILD_DIR"/. /app/angular-output/


# =====================================
# Stage 2: Production Nginx Server
# =====================================

FROM nginx:alpine AS production

RUN rm -rf /usr/share/nginx/html/*

# Copy Angular browser build
COPY --from=build /app/angular-output/ /usr/share/nginx/html/

# Copy Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
