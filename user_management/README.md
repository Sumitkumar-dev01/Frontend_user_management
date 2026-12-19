# User Management System · Frontend

A responsive React application with separate workspaces for regular users, admins, and super admins.

**[Live application](https://frontend-user-management-drab.vercel.app)** · **[Backend source code](https://github.com/Sumitkumar-dev01/User_management)** · **[API documentation](https://user-management-jedv.onrender.com/api-docs/)**

## What the frontend does

| Screen | Capabilities |
| --- | --- |
| Welcome and account access | Public welcome page, registration, sign-in, and password recovery forms. |
| Super-admin workspace | View administrator details, create accounts, edit account fields, and confirm deactivation. |
| Admin workspace | Create regular users, edit names and emails, and deactivate accounts. |
| User workspace | View account details and sign out. |

The management dashboards use backend pagination with search by name or email, active-status filters, sorting, and a selectable page size. Successful changes show a dismissible notification, and deactivation uses an in-app confirmation.

## Frontend implementation

- **Role-aware routing** sends users to their dashboard after sign-in. The Express API enforces access to protected records and actions.
- **Automatic session refresh** uses Axios to refresh after a protected request returns `401`, then retries the request once. Concurrent requests in the same tab share a refresh attempt.
- **Password-reset navigation** opens the public `/reset-password` page from the email link. Delivery on the hosted app depends on the backend’s standalone email worker.
- **Responsive forms** provide visible labels, keyboard focus, and password visibility controls.

**Stack** · React, TypeScript, Vite, Redux Toolkit, React Router, Axios, Tailwind CSS, Oxlint

## Deployment

The frontend runs on Vercel. Requests to `/api/v1` are forwarded to the Render API through the Vercel origin, so the browser can use the backend’s authentication cookies on the same site. The Vercel project root is `user_management`.

## Run locally

Use Node.js 22.12+ or 24 and npm. Start the [backend](https://github.com/Sumitkumar-dev01/User_management) on port `3000` first. From this frontend folder, run:

```powershell
npm ci
npm run dev
```

Open [the local app](http://localhost:5173/). The API defaults to `http://localhost:3000/api/v1`. Use `VITE_API_BASE_URL` to configure a different endpoint. Run `npm run build` for a production build and `npm run lint` for frontend checks.
