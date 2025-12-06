# Frontend (React) for Ratings App

## Run locally
1. cd frontend
2. npm install
3. create .env in frontend:
   REACT_APP_API_URL=http://localhost:4000/api
4. npm start

## Build & Deploy
- Build: `npm run build`
- Deploy suggestions:
  - Vercel: connect repo and set root = frontend, set environment variable REACT_APP_API_URL to your backend's public URL (e.g. https://your-backend.onrender.com/api)
  - Netlify or other static hosts also work.

Important: after login this app stores:
- `token` in localStorage (key `token`)
- `user` in localStorage (key `user`), where `user` is the JSON returned by the backend login (contains `id`, `role`, `name`, `email`).
