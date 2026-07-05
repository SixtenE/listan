# Listan

A modern **full‑stack web application** for creating and managing lists with authentication and persistent storage.

🔗 **Live demo:** https://listan.sixten.app

---

## Screenshot

![Listan Screenshot](./screenshot.png)

---

## Description

Listan is a full‑stack application that allows users to create, manage, and organize lists in a clean and intuitive interface.  
Authentication is handled securely, and all data is persisted in a backend database.

This project was built to practice and demonstrate modern full‑stack JavaScript development using production‑ready tools.

---

## Tech Stack

### Frontend

- **Next.js** (App Router)
- **TypeScript**
- **React**
- **Tailwind CSS**

### Backend

- **Convex** – database and server‑side functions
- **Clerk** – authentication & user management

### Deployment

- **Railway** – backend & infrastructure
- **Custom domain** – `listan.sixten.app`

---

## Features

- User authentication (sign up / sign in) via Clerk
- Create, read, update, and delete lists
- Paste a text/iMessage and let AI extract the items and add them to your list
- Persistent data storage using Convex
- Server‑side backend functions
- Responsive and accessible UI
- Deployed and publicly accessible

---

## AI Item Extraction

On a list page, the sparkles button next to the item input opens a dialog where you can paste a message (e.g. an iMessage like _"Can you grab milk, eggs and some bread on your way home?"_). An LLM extracts the shopping items and adds them to the list, skipping items that are already on it.

This is powered by [OpenRouter](https://openrouter.ai) via the OpenAI SDK, running in a Convex action.

### Setup

Set the following environment variables **on your Convex deployment** (Convex dashboard → Settings → Environment Variables, or via the CLI):

```bash
npx convex env set OPENROUTER_API_KEY sk-or-...
# Optional — defaults to openai/gpt-4o-mini
npx convex env set OPENROUTER_MODEL openai/gpt-4o-mini
```

---

## Architecture

The application is built using a modern full‑stack architecture:

- The **Next.js frontend** handles routing, UI, and client‑side interactions
- **Clerk** manages authentication and user sessions
- **Convex** provides backend functions and database access
- The application is deployed on **Railway** with a custom domain
