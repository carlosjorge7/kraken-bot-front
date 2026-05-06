#!/bin/bash

# ============================================
# KRAKEN FRONTEND - SETUP SCRIPT
# ============================================
# Script de instalación y configuración inicial
# para el frontend Angular del sistema Kraken

set -e

echo "======================================"
echo "Kraken Frontend - Setup"
echo "======================================"
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar Node.js
echo -e "${YELLOW}[1/5]${NC} Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}ERROR: Node.js no está instalado${NC}"
    echo "Por favor instala Node.js desde https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}✓${NC} Node.js encontrado: $NODE_VERSION"

# Verificar npm
echo -e "${YELLOW}[2/5]${NC} Verificando npm..."
if ! command -v npm &> /dev/null; then
    echo -e "${RED}ERROR: npm no está instalado${NC}"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo -e "${GREEN}✓${NC} npm encontrado: $NPM_VERSION"

# Instalar dependencias
echo ""
echo -e "${YELLOW}[3/5]${NC} Instalando dependencias..."
npm install

# Verificar instalación de Angular CLI (opcional)
echo ""
echo -e "${YELLOW}[4/5]${NC} Verificando Angular CLI..."
if ! command -v ng &> /dev/null; then
    echo -e "${YELLOW}⚠${NC} Angular CLI no está instalado globalmente"
    echo "Puedes instalarlo con: npm install -g @angular/cli"
    echo "O usar: npm run ng -- <comando>"
else
    NG_VERSION=$(ng version | head -n 1)
    echo -e "${GREEN}✓${NC} Angular CLI encontrado"
fi

# Configurar environment
echo ""
echo -e "${YELLOW}[5/5]${NC} Configuración del entorno..."
echo ""
echo "Verifica la configuración en:"
echo "  src/environments/environment.development.ts"
echo ""
echo "Backend URL actual:"
echo "  apiUrl: http://localhost:8000"
echo "  wsUrl: ws://localhost:8000"
echo ""

# Resumen
echo "======================================"
echo -e "${GREEN}Setup completado ✓${NC}"
echo "======================================"
echo ""
echo "Próximos pasos:"
echo ""
echo "1. Asegúrate de que el backend FastAPI esté corriendo:"
echo "   cd ../kraken-bot/backend"
echo "   uvicorn app.main:app --reload"
echo ""
echo "2. Inicia el servidor de desarrollo:"
echo "   npm start"
echo ""
echo "3. Abre tu navegador en:"
echo "   http://localhost:4200"
echo ""
echo "Comandos útiles:"
echo "  npm start          - Servidor de desarrollo"
echo "  npm run build      - Build de producción"
echo "  npm run watch      - Build con watch mode"
echo ""
echo "======================================"
echo "Happy coding! 🚀"
echo "======================================"
