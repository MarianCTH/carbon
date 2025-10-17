# 🚀 Ghid Deploy Vercel cu Backend și PostgreSQL

## 📋 **Pași pentru deploy complet**

### **1. Pregătirea bazei de date PostgreSQL**

#### **Opțiunea A: Vercel Postgres (Recomandat)**
1. Mergi la [Vercel Dashboard](https://vercel.com/dashboard)
2. Selectează proiectul tău sau creează unul nou
3. Mergi la tab-ul **Storage**
4. Click **Create Database** → **Postgres**
5. Alege numele bazei de date (ex: `agricarbon-db`)
6. Notează **Connection String**-ul

#### **Opțiunea B: Supabase (Alternativă)**
1. Mergi la [Supabase](https://supabase.com)
2. Creează un proiect nou
3. Mergi la **Settings** → **Database**
4. Copiază **Connection String**-ul

### **2. Configurarea variabilelor de mediu**

#### **În Vercel Dashboard:**
1. Mergi la proiectul tău
2. Click **Settings** → **Environment Variables**
3. Adaugă următoarele variabile:

```
DATABASE_URL=postgresql://username:password@host:port/database?schema=public
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NEXTAUTH_URL=https://your-app-name.vercel.app
NEXTAUTH_SECRET=your-nextauth-secret-key
```

### **3. Configurarea fișierelor pentru deploy**

#### **A. Actualizează package.json**
```json
{
  "scripts": {
    "build": "prisma generate && next build",
    "postinstall": "prisma generate"
  }
}
```

#### **B. Creează vercel.json**
```json
{
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "buildCommand": "prisma generate && next build"
}
```

### **4. Deploy-ul pe Vercel**

#### **Metoda 1: Vercel CLI (Recomandat)**
```bash
# Instalează Vercel CLI
npm i -g vercel

# Login în Vercel
vercel login

# Deploy
vercel

# Pentru deploy de producție
vercel --prod
```

#### **Metoda 2: GitHub Integration**
1. Push codul pe GitHub
2. Conectează repository-ul la Vercel
3. Configurează variabilele de mediu
4. Deploy automat

### **5. Configurarea bazei de date după deploy**

#### **A. Rulează migrațiile**
```bash
# Conectează-te la Vercel
vercel env pull .env.local

# Rulează migrațiile
npx prisma db push

# Populează baza de date
npx prisma db seed
```

#### **B. Sau folosește Vercel CLI**
```bash
# Deploy cu migrații
vercel --prod

# Apoi rulează în Vercel Functions
vercel env pull .env.local
npx prisma db push
npx prisma db seed
```

### **6. Verificarea deploy-ului**

1. **Testează API-urile:**
   - `https://your-app.vercel.app/api/auth/register`
   - `https://your-app.vercel.app/api/auth/login`

2. **Testează funcționalitățile:**
   - Înregistrare utilizator
   - Login
   - Crearea raportelor
   - Export PDF

### **7. Troubleshooting**

#### **Probleme comune:**

**A. Eroare de conexiune la baza de date:**
- Verifică `DATABASE_URL` în Environment Variables
- Asigură-te că baza de date este accesibilă public

**B. Eroare Prisma:**
- Verifică că `prisma generate` rulează în build
- Verifică că `@prisma/client` este în dependencies

**C. Eroare de autentificare:**
- Verifică `JWT_SECRET` și `NEXTAUTH_SECRET`
- Asigură-te că sunt setate în Environment Variables

### **8. Optimizări pentru producție**

#### **A. Securitate:**
- Folosește parole puternice pentru JWT
- Activează HTTPS
- Configurează CORS dacă e necesar

#### **B. Performanță:**
- Activează caching în Vercel
- Optimizează query-urile Prisma
- Folosește connection pooling

#### **C. Monitoring:**
- Activează Vercel Analytics
- Configurează error tracking
- Monitorizează performanța API-urilor

## 🎯 **Checklist final**

- [ ] Baza de date PostgreSQL configurată
- [ ] Environment variables setate în Vercel
- [ ] package.json actualizat cu script-uri Prisma
- [ ] vercel.json creat (opțional)
- [ ] Deploy realizat cu succes
- [ ] Migrații rulate
- [ ] Baza de date populată
- [ ] Funcționalități testate
- [ ] Monitoring configurat

## 📞 **Suport**

Dacă întâmpini probleme:
1. Verifică logs-urile în Vercel Dashboard
2. Testează API-urile individual
3. Verifică conexiunea la baza de date
4. Consultă documentația Vercel și Prisma

