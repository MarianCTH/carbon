# ⚡ Deploy Rapid pe Vercel

## 🎯 **Pași rapizi pentru deploy**

### **1. Instalează Vercel CLI**
```bash
npm i -g vercel
```

### **2. Login în Vercel**
```bash
vercel login
```

### **3. Deploy**
```bash
# Opțiunea 1: Script automat (Windows)
.\deploy.ps1

# Opțiunea 2: Manual
vercel --prod
```

### **4. Configurează baza de date**

#### **A. Creează baza de date PostgreSQL:**
- Mergi la [Vercel Dashboard](https://vercel.com/dashboard)
- **Storage** → **Create Database** → **Postgres**
- Notează **Connection String**-ul

#### **B. Adaugă Environment Variables:**
```
DATABASE_URL=postgresql://username:password@host:port/database?schema=public
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NEXTAUTH_URL=https://your-app-name.vercel.app
NEXTAUTH_SECRET=your-nextauth-secret-key
```

### **5. Configurează baza de date**
```bash
# Rulează migrațiile
npx prisma db push

# Populează baza de date
npx prisma db seed
```

### **6. Testează aplicația**
- Accesează URL-ul de deploy
- Testează înregistrarea și login-ul
- Creează un raport

## 🚨 **Probleme comune**

**Eroare de conexiune la baza de date:**
- Verifică `DATABASE_URL` în Environment Variables
- Asigură-te că baza de date este publică

**Eroare Prisma:**
- Verifică că `prisma generate` rulează în build
- Verifică că `@prisma/client` este în dependencies

**Eroare de autentificare:**
- Verifică `JWT_SECRET` și `NEXTAUTH_SECRET`
- Asigură-te că sunt setate în Environment Variables

## 📞 **Suport**

Dacă întâmpini probleme:
1. Verifică logs-urile în Vercel Dashboard
2. Testează API-urile individual
3. Verifică conexiunea la baza de date
4. Consultă documentația Vercel și Prisma

