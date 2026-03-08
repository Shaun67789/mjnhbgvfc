# Render Deployment Guide 🚀

Follow these steps to deploy your Powerful API Server to Render.

## 1. Prepare Your Repository

Since Render pulls code from GitHub or GitLab, you need to push your code there first.

**Important:** Ensure you have a `.gitignore` file so you don't upload large dependency folders or your local database.

### Create a `.gitignore` file:

Create a file named `.gitignore` in the root folder with this content:

```
node_modules
database.sqlite
endpoints.txt
.env
```

## 2. Deploy to Render (Web Service)

1. **Sign in** to [Render](https://render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub/GitLab repository.
4. Use the following settings:
   - **Name:** `my-api-server` (or whatever you like)
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js` (or `npm start`)

## 3. Handling Database Persistence (CRITICAL) ⚠️

Render's file system is **ephemeral**. This means every time the server restarts or you deploy new code, your `database.sqlite` file will be **deleted**, and all your users/API keys will disappear.

### Option A: Use a Render Disk (Paid)

If you are on an upgraded plan, you can attach a "Disk" to your service:

1. Go to the **Disks** tab in your service settings.
2. Click **Add Disk**.
3. Mount it to `/var/data`.
4. Update your `db.js` file path to point to `/var/data/database.sqlite`.

### Option B: Use an External Database (Recommended for Free)

Instead of SQLite, you can use **PostgreSQL** (which Render offers for free for 90 days) or **Supabase/MongoDB**. Using an external database ensures your data is never lost.

## 4. Accessing Your Admin Panel

Once deployed, your server will have a URL like `https://my-api-server.onrender.com`.

- **User Portal:** `https://my-api-server.onrender.com/`
- **Admin Panel:** `https://my-api-server.onrender.com/#shaun` (Password: `2810`)

## 5. Environment Variables

If you decide to use a custom port or external database URLs, add them in the **Environment** tab on Render.

---

**Your API is now ready for the world!** 🌍
