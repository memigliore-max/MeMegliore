document.addEventListener('DOMContentLoaded', () => {
  const checkoutButton = document.getElementById('checkout-button');
  const card = document.querySelector('.pricing-card');

  // Premium Micro-interaction: Mouse tracking glow effect on the pricing card
  if (card) {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);
    });
  }

  // Handle Stripe Checkout Redirect
  if (checkoutButton) {
    checkoutButton.addEventListener('click', async () => {
      // Set loading state on button
      const btnText = checkoutButton.querySelector('.btn-text');
      const btnArrow = checkoutButton.querySelector('.btn-arrow');
      
      const originalText = btnText.textContent;
      btnText.textContent = 'Preparing Secure Checkout...';
      btnArrow.innerHTML = '<span class="button-spinner"></span>';
      checkoutButton.disabled = true;

      try {
        const response = await fetch('/create-checkout-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        const session = await response.json();
        
        if (session.url) {
          // Redirect the customer to Stripe Checkout
          window.location.href = session.url;
        } else {
          throw new Error('Stripe session URL not found');
        }
      } catch (error) {
        console.error('Error redirecting to checkout:', error);
        
        // Reset button state
        btnText.textContent = originalText;
        btnArrow.textContent = '→';
        checkoutButton.disabled = false;
        
        // Alert the user with an elegant, non-intrusive message
        const errorMsg = document.createElement('p');
        errorMsg.className = 'error-text';
        errorMsg.style.marginTop = '1rem';
        errorMsg.textContent = 'Checkout is temporarily unavailable. Please try again.';
        if (!card.querySelector('.error-text')) {
          card.querySelector('.card-content').appendChild(errorMsg);
        }
      }
    });
  }
});
