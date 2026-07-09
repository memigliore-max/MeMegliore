require('dotenv').config();
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { query, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 4242;

// --- Security & Rate Limiting ---
// Helmet helps secure Express apps by setting HTTP response headers.
app.use(helmet({
  contentSecurityPolicy: false // Disabled for now to prevent blocking Stripe's checkout scripts. Can be configured later.
}));

// Rate limiting to prevent brute-force or DDoS attacks.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window`
  message: { error: 'Too many requests, please try again later.' },
});
// Apply the rate limiting middleware to all requests.
app.use(limiter);

// --- Middleware ---
// Parse incoming JSON payloads and serve static files
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// NOTE: Authentication implementation (e.g. Firebase, Auth0, Supabase JWT validation)
// Currently omitted since this is a public checkout flow, but can be added here for private routes.
// const authenticate = (req, res, next) => { /* verify token */ next(); };

/**
 * Creates a Stripe Checkout Session.
 * Note: payment_method_types is intentionally omitted to support dynamic payment methods
 * configured from the Stripe Dashboard.
 */
app.post('/create-checkout-session', async (req, res) => {
  try {
    const domain = `${req.protocol}://${req.get('host')}`;
    
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'MeMigliore Pro Plan',
              description: 'Unlock full access to analytics, custom metrics, and lifetime updates.',
            },
            unit_amount: 1900, // $19.00 USD
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${domain}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${domain}/cancel.html`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Endpoint to retrieve checkout session details for the success page.
 */
app.get('/session-status', [
  // Input validation: ensure session_id is provided and is a valid string
  query('session_id').isString().trim().notEmpty().withMessage('session_id is required and must be a valid string')
], async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { session_id } = req.query;

    // Retrieve session from Stripe API using the validated session_id
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    res.json({
      status: session.status,
      customer_email: session.customer_details ? session.customer_details.email : null,
      amount_total: session.amount_total,
      currency: session.currency
    });
  } catch (error) {
    console.error('Error retrieving session:', error);
    res.status(500).json({ error: error.message });
  }
});

// Specific clean routes for separate pages
app.get('/quiz', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'quiz.html'));
});

app.get('/results', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'results.html'));
});

app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'checkout.html'));
});

app.get('/success', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'success.html'));
});

// Fallback to index.html for undefined frontend routes
app.get('*splat', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
