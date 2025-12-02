#!/bin/bash

# M.M.H Delivery System - Setup Script
# This script automates the installation process

echo "🚀 M.M.H Delivery System - Setup"
echo "=================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo "📦 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✅ Node.js $(node --version) found${NC}"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL is not installed${NC}"
    echo "Please install PostgreSQL from https://www.postgresql.org/"
    exit 1
fi
echo -e "${GREEN}✅ PostgreSQL found${NC}"
echo ""

# Database setup
echo "💾 Setting up database..."
read -p "Enter PostgreSQL username (default: postgres): " DB_USER
DB_USER=${DB_USER:-postgres}

read -sp "Enter PostgreSQL password: " DB_PASSWORD
echo ""

# Create database
echo "Creating database..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -c "CREATE DATABASE mmh_delivery;" 2>/dev/null || echo -e "${YELLOW}⚠️  Database might already exist${NC}"

# Run schema
echo "Running database schema..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d mmh_delivery -f database/schema.sql
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database setup complete${NC}"
else
    echo -e "${RED}❌ Database setup failed${NC}"
    exit 1
fi
echo ""

# Backend setup
echo "⚙️  Setting up backend..."
cd backend

# Install dependencies
echo "Installing backend dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${RED}❌ Backend installation failed${NC}"
    exit 1
fi

# Create .env file
if [ ! -f .env ]; then
    echo "Creating backend .env file..."
    cp .env.example .env
    
    # Update .env with database credentials
    sed -i "s/DB_USER=postgres/DB_USER=$DB_USER/" .env
    sed -i "s/DB_PASSWORD=your_password_here/DB_PASSWORD=$DB_PASSWORD/" .env
    
    echo -e "${GREEN}✅ Backend .env created${NC}"
    echo -e "${YELLOW}⚠️  Please update JWT_SECRET in backend/.env${NC}"
else
    echo -e "${YELLOW}⚠️  backend/.env already exists, skipping${NC}"
fi

cd ..
echo ""

# Frontend setup
echo "💻 Setting up frontend..."
cd frontend

# Install dependencies
echo "Installing frontend dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${RED}❌ Frontend installation failed${NC}"
    exit 1
fi

# Create .env file
if [ ! -f .env ]; then
    echo "Creating frontend .env file..."
    cp .env.example .env
    echo -e "${GREEN}✅ Frontend .env created${NC}"
else
    echo -e "${YELLOW}⚠️  frontend/.env already exists, skipping${NC}"
fi

cd ..
echo ""

# Success message
echo "=================================="
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your API keys (WhatsApp, Google Maps)"
echo "2. Start the backend: cd backend && npm run dev"
echo "3. Start the frontend: cd frontend && npm start"
echo ""
echo "Default login credentials:"
echo "Username: admin"
echo "Password: admin123"
echo ""
echo -e "${YELLOW}⚠️  Remember to change the admin password after first login!${NC}"
echo ""
echo "For more information, see INSTALLATION.md"
echo "=================================="
