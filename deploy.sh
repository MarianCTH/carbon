#!/bin/bash

# 🚀 Script pentru deploy automat pe Vercel

echo "🚀 Începe deploy-ul pe Vercel..."

# Verifică dacă Vercel CLI este instalat
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI nu este instalat. Instalează cu: npm i -g vercel"
    exit 1
fi

# Verifică dacă utilizatorul este logat în Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Te rog să te loghezi în Vercel:"
    vercel login
fi

# Generează Prisma client
echo "📦 Generează Prisma client..."
npx prisma generate

# Deploy pe Vercel
echo "🚀 Deploy pe Vercel..."
vercel --prod

# Verifică dacă deploy-ul a fost realizat cu succes
if [ $? -eq 0 ]; then
    echo "✅ Deploy realizat cu succes!"
    echo "📝 Următorii pași:"
    echo "1. Configurează variabilele de mediu în Vercel Dashboard"
    echo "2. Rulează migrațiile: npx prisma db push"
    echo "3. Populează baza de date: npx prisma db seed"
    echo "4. Testează aplicația"
else
    echo "❌ Deploy-ul a eșuat. Verifică logs-urile pentru detalii."
    exit 1
fi

