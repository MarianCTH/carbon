# 🚀 Deploy pe Vercel cu PostgreSQL

## 📋 Pași pentru Deploy

### **1. Pregătire Locală**
```bash
# Asigură-te că ai toate dependențele
npm install

# Generează Prisma client
npm run db:generate
```

### **2. Setup Vercel Postgres (Recomandat)**

#### Opțiunea A: Vercel CLI
```bash
# Instalează Vercel CLI
npm i -g vercel

# Login la Vercel
vercel login

# Deploy
vercel

# Adaugă Vercel Postgres
vercel env add DATABASE_URL
# Alege "Vercel Postgres" când îți cere tipul
```

#### Opțiunea B: Vercel Dashboard
1. Mergi pe https://vercel.com
2. Creează un proiect nou
3. Conectează GitHub repository-ul
4. În Settings → Environment Variables:
   - `DATABASE_URL` - Vercel Postgres connection string
   - `JWT_SECRET` - un string secret pentru JWT
   - `NEXTAUTH_URL` - URL-ul aplicației tale
   - `NEXTAUTH_SECRET` - un string secret pentru NextAuth

### **3. Setup Baza de Date**

#### Pentru Vercel Postgres:
```bash
# După deploy, rulează migrațiile
vercel env pull .env.local
npx prisma db push
npx prisma db seed
```

#### Pentru Supabase (Alternativă gratuită):
1. Creează cont pe https://supabase.com
2. Creează un proiect nou
3. Mergi la Settings → Database
4. Copiază connection string-ul
5. Adaugă în Vercel Environment Variables

### **4. Deploy Final**
```bash
# Deploy pe Vercel
vercel --prod

# Sau push pe GitHub (dacă ai conectat repo-ul)
git add .
git commit -m "Ready for production"
git push origin main
```

## 🔧 **Environment Variables pentru Vercel**

Adaugă aceste variabile în Vercel Dashboard:

```env
DATABASE_URL=postgresql://username:password@host:port/database?schema=public
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your-nextauth-secret-key
```

## 🎯 **Opțiuni de Bază de Date**

### **1. Vercel Postgres (Recomandat)**
- ✅ **Integrat perfect** cu Vercel
- ✅ **Scaling automat**
- ✅ **Backup automat**
- ❌ **Costă** (dar are plan gratuit)

### **2. Supabase (Gratuit)**
- ✅ **Complet gratuit** până la 500MB
- ✅ **PostgreSQL complet**
- ✅ **Dashboard frumos**
- ✅ **Real-time features**

### **3. Neon (Serverless)**
- ✅ **Serverless PostgreSQL**
- ✅ **Gratuit** până la 3GB
- ✅ **Scaling automat**
- ✅ **Branching pentru baze de date**

## 🚨 **Troubleshooting**

**Eroare "Can't reach database server":**
- Verifică că `DATABASE_URL` este setat corect în Vercel
- Verifică că baza de date este accesibilă public

**Eroare de build:**
- Asigură-te că ai `postinstall` script în package.json
- Verifică că Prisma client este generat

**Eroare de migrație:**
- Rulează `npx prisma db push` local cu connection string-ul de producție
- Verifică că schema este corectă

## 🎉 **După Deploy**

1. **Testează aplicația** pe URL-ul Vercel
2. **Verifică autentificarea** - înregistrează un utilizator nou
3. **Testează toate funcționalitățile**
4. **Configurează domeniul personalizat** (opțional)

## 📊 **Monitorizare**

- **Vercel Analytics** - pentru performanță
- **Vercel Functions** - pentru API calls
- **Database Dashboard** - pentru utilizarea bazei de date

---

**Recomandarea mea:** Folosește **Supabase** pentru că este gratuit, puternic și ușor de configurat! 🚀

