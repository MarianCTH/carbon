# EcoScope - Carbon Footprint Calculator

Aplicatie Next.js pentru calcularea amprentei de carbon in sectorul agricol.

## 🚀 Deployment pe cPanel

### Pregatirea aplicatiei:
1. **Uploadeaza** toate fisierele din folderul `cpanel-deploy/` pe serverul tau cPanel
2. **Configureaza** variabilele de mediu in cPanel (Environment Variables):
   - `DATABASE_URL` - Connection string PostgreSQL
   - `JWT_SECRET` - Secret pentru autentificare
   - `NEXTAUTH_SECRET` - Secret pentru NextAuth
   - `NEXTAUTH_URL` - URL-ul aplicatiei
   - `NODE_ENV` - production

### Configurarea Node.js in cPanel:
- **Application Startup File:** `server.js`
- **Application Root:** directorul aplicatiei
- **Node.js Version:** 18.x sau mai nou

### Pornirea aplicatiei:
```bash
node server.js
```

## 🛠️ Development

```bash
npm run dev
```

## 📦 Build

```bash
npm run build
npm run start
```
