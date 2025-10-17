# 🐘 Setup PostgreSQL pentru AgriCarbon

## 📋 Instalare PostgreSQL pe Windows

### Opțiunea 1: PostgreSQL Installer (Recomandat)
1. Descarcă de la: https://www.postgresql.org/download/windows/
2. Rulează installer-ul
3. Alege portul 5432 (default)
4. Setează parola pentru utilizatorul `postgres`
5. Completează instalarea

### Opțiunea 2: Docker (Alternativă rapidă)
```bash
# Rulează PostgreSQL în Docker
docker run --name postgres-agricarbon -e POSTGRES_PASSWORD=password -e POSTGRES_DB=agricarbon_db -p 5432:5432 -d postgres:15
```

### Opțiunea 3: Chocolatey
```bash
choco install postgresql
```

## 🔧 Configurare Bază de Date

### 1. Conectare la PostgreSQL
```bash
# Folosește psql (vine cu PostgreSQL)
psql -U postgres -h localhost
```

### 2. Creează baza de date
```sql
CREATE DATABASE agricarbon_db;
CREATE USER agricarbon_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE agricarbon_db TO agricarbon_user;
\q
```

### 3. Actualizează .env
```env
DATABASE_URL="postgresql://agricarbon_user:your_secure_password@localhost:5432/agricarbon_db?schema=public"
```

## 🚀 Setup Rapid cu Docker

Dacă ai Docker instalat, poți rula:

```bash
# 1. Pornește PostgreSQL
docker run --name postgres-agricarbon -e POSTGRES_PASSWORD=password -e POSTGRES_DB=agricarbon_db -p 5432:5432 -d postgres:15

# 2. Actualizează .env
echo 'DATABASE_URL="postgresql://postgres:password@localhost:5432/agricarbon_db?schema=public"' > .env

# 3. Generează și aplică schema
npm run db:generate
npm run db:push

# 4. Populează cu date demo
npm run db:seed

# 5. Pornește aplicația
npm run dev
```

## 🔍 Verificare

Pentru a verifica că PostgreSQL rulează:
```bash
# Verifică procesele
Get-Process | Where-Object {$_.ProcessName -like "*postgres*"}

# Testează conexiunea
psql -U postgres -h localhost -c "SELECT version();"
```

## 🛠️ Comenzi Utile

```bash
# Oprește PostgreSQL
net stop postgresql-x64-15

# Pornește PostgreSQL
net start postgresql-x64-15

# Restart PostgreSQL
net stop postgresql-x64-15 && net start postgresql-x64-15
```

## 🚨 Troubleshooting

**Eroare "Can't reach database server":**
- Verifică că PostgreSQL rulează: `Get-Process | Where-Object {$_.ProcessName -like "*postgres*"}`
- Verifică portul: `netstat -an | findstr 5432`
- Verifică firewall-ul Windows

**Eroare de autentificare:**
- Verifică utilizatorul și parola în `DATABASE_URL`
- Asigură-te că utilizatorul are permisiuni pe baza de date

**Eroare de conexiune:**
- Verifică că serviciul PostgreSQL rulează
- Verifică că portul 5432 nu este ocupat de alt proces

