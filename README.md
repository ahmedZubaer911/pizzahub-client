# PizzaHub Client

A responsive food-ordering platform built with **Next.js, React, TypeScript, and Tailwind CSS**. Customers can explore menus and place orders, vendors can manage restaurants and orders, and administrators can manage the platform.

## Live Application

- **Frontend:** https://pizzahub-client-nu.vercel.app
- **Backend API:** Configured through `NEXT_PUBLIC_API_URL`.

## Features

### Customer
- Browse approved menu items.
- Search and filter by name, category, and location.
- Sort menu items by price.
- Add items to cart and manage quantities.
- Place cash-on-delivery orders.
- View order history and cancel pending orders.
- Manage profile information.

### Vendor
- Manage restaurant menu items.
- Upload menu images through ImgBB.
- Track menu approval status.
- Manage incoming orders and update order status.
- View subscription information and upgrade to Premium.

### Administrator
- View platform analytics.
- Manage users and user roles.
- Approve or reject menu submissions.
- Manage platform orders and subscription transactions.

### Other Features
- Responsive desktop and mobile layouts.
- Light and dark themes.
- Role-based navigation and dashboard access.
- Better Auth authentication.
- Toast notifications and interactive UI.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Better Auth
- Lucide React and React Icons
- Framer Motion
- Sonner
- next-themes

## Getting Started

### Requirements
- Node.js
- npm
- A running PizzaHub backend API

### 1. Clone the repository

```bash
git clone https://github.com/ahmedZubaer911/pizzahub-client.git
cd pizzahub-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For production, use the deployed backend URL instead of localhost.

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Authentication and API Communication

The frontend uses Better Auth with the backend API. Protected API requests use JWT authentication through the Bearer token.

The application supports three primary roles:

- `customer`
- `vendor`
- `admin`

Customer pizza orders use cash on delivery. Stripe is used for vendor Premium subscriptions.

## Deployment

The frontend is deployed on Vercel.

1. Import the client repository into Vercel.
2. Configure `NEXT_PUBLIC_API_URL`.
3. Ensure the backend allows the production frontend origin.
4. Deploy the `main` branch.

## Related Repository

- [PizzaHub Server](https://github.com/ahmedZubaer911/pizzahub-server)

## Security

Never commit `.env.local` or expose private API keys in frontend code.
