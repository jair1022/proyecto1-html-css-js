# Imagen base ligera de Nginx
FROM nginx:stable-alpine

# Elimina el contenido por defecto de Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copia los archivos del proyecto al contenedor
COPY . /usr/share/nginx/html

# Expone el puerto 80
EXPOSE 80

# Comando de inicio del contenedor
CMD ["nginx", "-g", "daemon off;"]
