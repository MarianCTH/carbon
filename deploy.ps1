# 🚀 Script PowerShell pentru deploy automat pe Vercel

Write-Host "🚀 Incepe deploy-ul pe Vercel..." -ForegroundColor Green

# Verifica daca Vercel CLI este instalat
try {
    vercel --version | Out-Null
} catch {
    Write-Host "❌ Vercel CLI nu este instalat. Instaleaza cu: npm i -g vercel" -ForegroundColor Red
    exit 1
}

# Verifica daca utilizatorul este logat in Vercel
try {
    vercel whoami | Out-Null
} catch {
    Write-Host "🔐 Te rog sa te loghezi in Vercel:" -ForegroundColor Yellow
    vercel login
}

# Genereaza Prisma client
Write-Host "📦 Genereaza Prisma client..." -ForegroundColor Blue
npx prisma generate

# Deploy pe Vercel
Write-Host "🚀 Deploy pe Vercel..." -ForegroundColor Green
vercel --prod

# Verifica daca deploy-ul a fost realizat cu succes
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Deploy realizat cu succes!" -ForegroundColor Green
    Write-Host "📝 Urmatorii pasi:" -ForegroundColor Yellow
    Write-Host "1. Configureaza variabilele de mediu in Vercel Dashboard" -ForegroundColor White
    Write-Host "2. Ruleaza migratiile: npx prisma db push" -ForegroundColor White
    Write-Host "3. Populeaza baza de date: npx prisma db seed" -ForegroundColor White
    Write-Host "4. Testeaza aplicatia" -ForegroundColor White
} else {
    Write-Host "❌ Deploy-ul a esuat. Verifica logs-urile pentru detalii." -ForegroundColor Red
    exit 1
}
