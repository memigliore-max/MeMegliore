# Stripe Integration Guide - MeMigliore

This guide documents the complete Stripe Checkout integration implemented in the **MeMigliore** project. It details the initial setup, API credentials configuration, file architecture, code logic, and testing instructions for both Test and Live modes.

---

## 1. Project Overview

We have integrated **Stripe Checkout Sessions** into a Node.js & Express backend, connected to a premium glassmorphic frontend. 

The integration utilizes Stripe's recommended best practices:
- **Dynamic Payment Methods**: The parameter `payment_method_types` is omitted from server-side Stripe calls, allowing you to manage and automatically optimize payment options (e.g., Cards, Apple Pay, Google Pay, Link) directly from your Stripe Dashboard without changing code.
- **Environment Separation**: API keys are stored in a gitignored `.env` file to prevent secret exposure.
- **Session Verification**: The success redirect page programmatically retrieves the Stripe Checkout Session details via a backend proxy to verify the transaction status and amount.

---

## 2. Project Architecture

The following files were created in `C:\Users\lukut\Desktop\memigliore`:

```text
memigliore/
├── .agents/                    # Local AI agent skills (Stripe documentation)
├── node_modules/               # Installed dependencies
├── public/                     # Static frontend files
│   ├── index.html              # Landing and pricing page
│   ├── style.css               # Modern glassmorphism CSS
│   ├── app.js                  # Client checkout triggers & UI effects
│   ├── success.html            # Success / payment verification page
│   └── cancel.html             # Cancel page
├── .env                        # Private credentials (gitignored)
├── .gitignore                  # Git ignore patterns
├── package.json                # Node.js dependencies
├── server.js                   # Express server & Stripe SDK controller
└── stripe.md                   # This integration guide
```

---

## 3. Installation & CLI Setup

To configure the agent with Stripe intelligence, we ran the Open Agent Skills package manager:
```powershell
npx skills add https://docs.stripe.com
```
This loaded the following resources under `.agents/skills/`:
- `stripe-best-practices`
- `stripe-directory`
- `stripe-projects`
- `upgrade-stripe`

---

## 4. API Credentials Configuration

Stripe credentials are stored in the [.env](file:///C:/Users/lukut/Desktop/memigliore/.env) file. 

### Sandbox / Test Mode Keys (Initial Setup)
- **Publishable Key:** `pk_test_51TqY6uLKUdku8ekkbPZ2g0derX1EVsTBuZ6fiKn1QJtBvd4T7WUA6fkCaBfTV2R2h1Ysox2e5iYYjdJ5GGPaBMvp00nCGgNS6l`
- **Secret Key:** `sk_test_***`

### Production / Live Mode Keys (Current Setup)
- **Publishable Key:** `pk_live_51TqY6kLx749McX7w1m8yXqQmT7TSCve8dlz36JhFOXGKzhCgoKUlHlkHmqlovzJmJfqDEEP6HaXJuRS3qajapHDx0074XFuwdw`
- **Secret Key:** `sk_live_***`

*Your current local configuration is set to **Live Mode**.*

---

## 5. Code Logic

### Backend: `server.js`
The server uses `dotenv` to load keys, serves static files from `/public`, and establishes two critical endpoints:
1. `POST /create-checkout-session`: Configures line items ($19.00 USD) and redirects to Stripe Checkout.
2. `GET /session-status`: Fetches checkout status programmatically to display order confirmation details.

```javascript
// Stripe Session Creation
const session = await stripe.checkout.sessions.create({
  line_items: [
    {
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'MeMigliore Pro Plan',
          description: 'Unlock full access to analytics, custom metrics, and lifetime updates.',
        },
        unit_amount: 1900,
      },
      quantity: 1,
    },
  ],
  mode: 'payment',
  success_url: `${domain}/success.html?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${domain}/cancel.html`,
});
```

### Frontend: `public/app.js`
Attaches to the **Upgrade Now** button, triggers the API call, and redirects the browser. It also injects a premium **interactive mouse-glow parallax effect** onto the card container.
```javascript
card.addEventListener('mousemove', (e) => {
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  card.style.setProperty('--x', `${x}px`);
  card.style.setProperty('--y', `${y}px`);
});
```

---

## 6. How to Run & Verify

### Running the Server
Ensure Node.js is installed, navigate to the folder, and run:
```powershell
node server.js
```
The server will boot on [http://localhost:4242](http://localhost:4242).

### Testing Live Payments
1. Open [http://localhost:4242](http://localhost:4242) and click **Upgrade Now**.
2. Because the server is loaded with your **live keys**, test card numbers (e.g., `4242...`) will be declined by Stripe.
3. To test end-to-end, use a real credit card. You can temporarily adjust the price to $1.00 in [server.js](file:///C:/Users/lukut/Desktop/memigliore/server.js) for testing and refund the charge via your Stripe Dashboard.
