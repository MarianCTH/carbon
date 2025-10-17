# 🚀 Backend Setup pentru AgriCarbon

## 📋 Cerințe

- Node.js 18+
- npm sau yarn
- **Opțional:** PostgreSQL 14+ (pentru producție)
- **Recomandat:** SQLite (pentru dezvoltare rapidă)

## 🛠️ Instalare și Configurare

### 1. Instalare dependențe
```bash
npm install
```

### 2. Configurare bază de date

**Opțiunea A: SQLite (Recomandat pentru dezvoltare)**
```bash
# Nu necesită instalare suplimentară - SQLite este inclus în Node.js
```

**Opțiunea B: PostgreSQL (Pentru producție)**
```sql
CREATE DATABASE agricarbon_db;
CREATE USER agricarbon_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE agricarbon_db TO agricarbon_user;
```

### 3. Configurare variabile de mediu

Creează fișierul `.env` în root-ul proiectului:

**Pentru SQLite:**
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-key"
```

**Pentru PostgreSQL:**
```env
DATABASE_URL="postgresql://agricarbon_user:your_password@localhost:5432/agricarbon_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-key"
```

### 4. Generare Prisma Client
```bash
npm run db:generate
```

### 5. Creare și aplicare migrări
```bash
npm run db:push
```

### 6. Populare bază de date cu date demo
```bash
npm run db:seed
```

## 🎯 Utilizatori Demo

După seeding, vei avea următorii utilizatori:

**Administrator:**
- Email: `admin@agricarbon.ro`
- Parolă: `admin123`
- Rol: ADMIN

**Utilizator Demo:**
- Email: `demo@agricarbon.ro`
- Parolă: `user123`
- Rol: USER

## 🚀 Pornire aplicație

```bash
npm run dev
```

Aplicația va fi disponibilă la `http://localhost:3000`

## 📊 Gestionare bază de date

### Prisma Studio (GUI pentru bază de date)
```bash
npm run db:studio
```

### Comenzi utile
```bash
# Generare Prisma Client
npm run db:generate

# Aplicare schimbări la schema
npm run db:push

# Creare migrație nouă
npm run db:migrate

# Populare cu date demo
npm run db:seed
```

## 🔐 API Endpoints

### Autentificare
- `POST /api/auth/register` - Înregistrare utilizator nou
- `POST /api/auth/login` - Autentificare
- `POST /api/auth/forgot-password` - Resetare parolă
- `POST /api/auth/reset-password` - Confirmare resetare parolă
- `POST /api/auth/verify` - Verificare token

### Exemple de utilizare

**Înregistrare:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 🛡️ Securitate

- Parolele sunt hash-uite cu bcrypt (12 rounds)
- JWT tokens cu expirare de 7 zile
- Middleware pentru protejarea rutelor
- Validare input cu Zod
- Rate limiting (recomandat pentru producție)

## 📁 Structura Backend

```
src/
├── app/api/auth/          # API routes pentru autentificare
├── lib/
│   ├── auth.ts           # Funcții pentru JWT și hash
│   ├── prisma.ts         # Configurare Prisma Client
│   ├── api.ts            # Client API
│   └── env.ts            # Variabile de mediu
├── middleware.ts         # Middleware pentru autentificare
└── contexts/
    └── AuthContext.tsx   # Context React pentru autentificare

prisma/
├── schema.prisma         # Schema bazei de date
└── seed.ts              # Script pentru populare date demo
```

## 🔧 Dezvoltare

Pentru a adăuga noi funcționalități:

1. Actualizează schema în `prisma/schema.prisma`
2. Rulează `npm run db:push` pentru a aplica schimbările
3. Creează API routes în `src/app/api/`
4. Actualizează tipurile TypeScript dacă este necesar

## 🚨 Troubleshooting

**Eroare de conexiune la baza de date:**
- **Pentru SQLite:** Verifică că fișierul `dev.db` poate fi creat în directorul proiectului
- **Pentru PostgreSQL:** Verifică că PostgreSQL rulează și că `DATABASE_URL` este corect
- Verifică că `DATABASE_URL` este setat corect în `.env`

**Eroare Prisma:**
- Rulează `npm run db:generate` pentru a regenera client-ul
- Verifică că schema este validă
- Pentru SQLite, asigură-te că directorul are permisiuni de scriere

**Eroare JWT:**
- Verifică că `JWT_SECRET` este setat în `.env`
- Asigură-te că secretul este suficient de complex

**Setup rapid cu SQLite:**
```bash
# 1. Creează fișierul .env
echo 'DATABASE_URL="file:./dev.db"' > .env
echo 'JWT_SECRET="your-secret-key"' >> .env

# 2. Generează și aplică schema
npm run db:generate
npm run db:push

# 3. Populează cu date demo
npm run db:seed

# 4. Pornește aplicația
npm run dev
```
