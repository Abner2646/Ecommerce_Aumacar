#!/bin/bash

echo "🚀 Iniciando despliegue automático..."

# 1. Bajar últimos cambios
echo "📥 Actualizando código desde GitHub..."
git pull origin main

# 2. Reconstruir y levantar contenedores
# Esto activará automáticamente el script init-db.sh dentro del contenedor
echo "🐳 Reconstruyendo contenedores Docker..."
docker compose up -d --build

# 3. Reiniciar nginx: si no, sigue apuntando a los contenedores viejos y la web da 502
echo "🔁 Reiniciando nginx..."
docker compose restart nginx

echo "✅ Despliegue completado con éxito."
echo "📡 El backend aplica las migraciones al arrancar."
