# SalonBook

## Project Name and Description

**SalonBook** is a full-stack salon appointment and service-management website. Customers can browse salon services, book appointments, view their upcoming bookings, manage profiles, and pay for appointments. Administrators can manage services, customers, appointments, and transactions from a dedicated dashboard.

## Important Features

- User sign-up and sign-in with email and password
- Role-based customer and administrator dashboards
- Browse and filter salon services by category
- View detailed information for each salon service
- Create and cancel customer appointments
- Track pending and upcoming appointment statuses
- Administrator controls for adding and updating services
- Administrator tools for managing users and appointment requests
- Stripe-powered appointment payments
- Responsive, accessible interface with a consistent salon-themed design

## Technology Stack

- **Framework:** Next.js 16 with the App Router
- **Frontend:** React 19, JavaScript, Tailwind CSS 4
- **Authentication:** Better Auth
- **Database:** MongoDB
- **Payments:** Stripe
- **UI Components:** Base UI, shadcn-style components, Lucide icons
- **Package Manager:** npm

## Installation Instructions

1. Make sure Node.js and npm are installed.
2. Clone the repository:

   ```bash
   git clone https://github.com/Ershadul-Alam/SaloonBook.git
   cd SaloonBook
   ```

3. Install the project dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the project root.
5. Add the required environment variable names from the section below.
6. Configure the MongoDB, external API, image-upload, authentication, and Stripe services referenced by those variables.

## How to Run the Project Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Other useful commands:

```bash
npm run build
npm run start
npm run lint
```

## Required Environment Variables

Add these variable names to `.env.local`; do not commit their values:

- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `DB_URI`
- `NEXT_PUBLIC_IMGBB_API_KEY`
- `NEXT_PUBLIC_SERVER_BASE_URI`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`

`NEXT_PUBLIC_*` variables are exposed to browser code, so only use values intended for public exposure.

## Live Website Link

Visit the deployed website: [https://saloon-book-nu.vercel.app/](https://saloon-book-nu.vercel.app/)
