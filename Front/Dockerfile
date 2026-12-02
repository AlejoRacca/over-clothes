# Etapa 1: construcción
FROM node:20 AS builder

# Establece el directorio de trabajo
WORKDIR /app

# Copia los archivos necesarios
COPY package.json package-lock.json* ./
COPY . .

# Instala las dependencias
RUN npm install

# Construye el proyecto para producción
RUN npm run build

# Etapa 2: servidor liviano para servir la app
FROM nginx:alpine

# Copia archivos de la build al directorio público de nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Elimina la configuración por defecto de nginx y usa una básica para SPAs
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d

# Expone el puerto por defecto
EXPOSE 80

# Comando por defecto
CMD ["nginx", "-g", "daemon off;"]
