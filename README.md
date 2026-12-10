# TurfPlay — Premium Football Turf Booking Platform

TurfPlay is a full-stack football turf booking platform built with **Next.js (App Router)**, **Framer Motion**, **GSAP**, **Lenis**, and an **Express.js + MongoDB Atlas (Mongoose)** backend with server-verified **Razorpay** payments and a protected **Admin Dashboard**.

## Quick Start

1. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and fill in your credentials:
   - `MONGODB_URI` — MongoDB Atlas connection string (when omitted, the backend uses an atomic local JSON fallback store at `backend/data/store.json` for local testing).
   - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Razorpay API credentials (defaults to interactive Razorpay Test Mode with server-side HMAC SHA-256 verification).
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD` — Admin dashboard login credentials.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Optional SMTP credentials for booking confirmation emails.

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Backend API & Next.js Frontend**:
   ```bash
   npm run dev:all
   ```
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:5000/api`
   - Admin Dashboard: `http://localhost:3000/admin`

4. **Production Build**:
   ```bash
   npm run build
   ```
