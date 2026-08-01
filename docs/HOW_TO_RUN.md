# lifeline — How to Run Locally

Yeh guide `lifeline-phase0.zip` ko extract karne ke baad follow karo. Teen cheezein
run karni hain: **database (MySQL)**, **backend (Express)**, aur **frontend (Svelte)** —
alag-alag terminal tabs me.

## 0. Prerequisites
- Node.js v18+ aur npm installed (`node -v` se check karo)
- MySQL Server installed aur running (local install ya XAMPP/WAMP/Docker — koi bhi chalega)
- Zip extract karke terminal wahi root folder (`lifeline/`) me kholo

---

## 1. Database (MySQL) setup

1. MySQL server start karo (agar already service ke through nahi chal raha).
2. MySQL me login karo aur database banao:
   ```bash
   mysql -u root -p
   ```
   ```sql
   CREATE DATABASE lifeline;
   EXIT;
   ```
3. `database/schema.sql` ab Phase 1 ke real tables ke saath ready hai
   (donors, camps, camp_registrations, emergency_requests). Run karne ke liye:
   ```bash
   mysql -u root -p lifeline < database/schema.sql
   ```

---

## 2. Backend (Express) setup

```bash
cd backend
cp .env.example .env
```

`.env` file kholo aur apni MySQL credentials daalo:
```
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=lifeline
```

Install aur run:
```bash
npm install
npm run dev
```

**Expect karo:**
```
lifeline backend listening on port 5000
MySQL connected successfully
```

Verify karne ke liye browser ya curl:
```bash
curl http://localhost:5000/api/health
```
Response: `{"success":true,"data":{"status":"ok"},"message":"lifeline backend is running"}`

> Agar "MySQL connection failed" dikhe — matlab MySQL service chal nahi raha, ya
> `.env` me credentials galat hain, ya `lifeline` database exist nahi karta (Step 1 dekho).

---

## 3. Frontend (Svelte + Vite) setup

Naya terminal tab kholo:
```bash
cd frontend
npm install
npm run dev
```

**Expect karo:**
```
VITE ready
Local:   http://localhost:5173/
```

Browser me `http://localhost:5173` kholo — "lifeline — frontend running ✅" dikhna
chahiye. Hero video wala design mockup dekhne ke liye:
`http://localhost:5173/mockup.html`

---

## 4. Postman (optional, testing ke liye)

- Postman kholo → Import → `docs/postman_collection.json`
- Isme abhi sirf Health Check request hai; naye endpoints banne par isme add karte jao.

---

## Quick reference

| Service | Command | URL |
|---|---|---|
| Backend | `cd backend && npm run dev` | http://localhost:5000/api/health |
| Frontend | `cd frontend && npm run dev` | http://localhost:5173 |
| Mockup (design reference) | — | http://localhost:5173/mockup.html |

## Troubleshooting

| Problem | Fix |
|---|---|
| `Error: connect ECONNREFUSED 127.0.0.1:3306` | MySQL service start nahi hai — usse start karo |
| `EADDRINUSE: port 5000` | Kisi aur process ne port le rakha hai — `.env` me `PORT` change karo ya us process ko kill karo |
| `npm install` me errors | Node version check karo (`node -v`, chahiye v18+) |
| `Cannot find module '../lightningcss.linux-x64-gnu.node'` | Windows machine se zip liya node_modules ke saath — Linux/Mac pe `cd frontend && npm install lightningcss-linux-x64-gnu` (ya `node_modules` delete karke fresh `npm install`) |
| Frontend blank page | `npm run dev` wale terminal me error dekho; usually missing `npm install` |
