# User Management System · Frontend

**A React application for account access, password recovery, and role-based administration.**

[Backend repository](https://github.com/Sumitkumar-dev01/User_management) · [Local app](http://localhost:5173/login)

## Project overview

The app gives each account type a workspace suited to its tasks. Admins and super admins manage accounts through searchable, paginated directories. Regular users can register, sign in, view their account, and recover their password.

| Role | What you can demonstrate |
| --- | --- |
| Super admin | Create an administrator, open account details, edit the name, email, or password, and confirm deactivation. |
| Admin | Create a regular user, edit their name or email, and deactivate the account. |
| Regular user | Register, sign in, view account details, sign out, or reset a forgotten password. |

**Stack** · React, TypeScript, Vite, Redux Toolkit, React Router, Axios, Tailwind CSS, Oxlint

## What I built

- **Role-specific navigation** routes users to their workspace after login and shows an access-denied page when needed. The backend enforces access to records and management actions.
- **Server-side directories** request only the selected page. Both dashboards support name or email search, status filtering, sorting, and a page-size selector.
- **Automatic session refresh** uses an Axios interceptor to refresh after a protected request returns `401`, then retries the original request once. Concurrent requests in the same tab share one refresh attempt.
- **Password recovery** includes a request form and a public reset page that reads the one-time token from the email link.
- **Responsive forms and feedback** include visible labels, keyboard focus indicators, password visibility controls, in-app deactivation confirmations, and dismissible success notifications.

## Run locally

Use Node.js 22.12+ or 24 and npm. Start the [companion backend](https://github.com/Sumitkumar-dev01/User_management) on port `3000` first. Start its email worker when testing password recovery.

From the frontend directory containing `package.json`, in PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
```

Set the API base URL in the frontend `.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

```powershell
npm run dev
```

Open [http://localhost:5173/login](http://localhost:5173/login). Use an existing super-admin account or create one with `npm run create:super-admin` in the **backend** directory. Super admins can create additional admin accounts from their dashboard.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create the production build in `dist/` |
| `npm run lint` | Check the frontend with Oxlint |

## Application routes

| Route | Screen |
| --- | --- |
| `/login`, `/register` | Sign in and create a regular user account |
| `/forgot-password`, `/reset-password` | Request and redeem a password reset link |
| `/super-admin` | Administrator directory |
| `/admin` | Regular-user directory |
| `/user` | My account |

## Interview demo

1. Sign in as super admin and create an administrator. Show the details panel and an update confirmation.
2. Sign in as that administrator. Search for a regular user, change the page size, and move between pages to show server-side pagination.
3. Use a demo account with an inbox you control to request a password reset. Open the email link, choose a new password, and sign in again.
