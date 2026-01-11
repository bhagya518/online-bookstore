let currentUser = "";
let cart = [];

// Get user from session storage
window.onload = function() {
  currentUser = sessionStorage.getItem('currentUser') || "";
  if (!currentUser) {
    // If no user, redirect to main page which will handle auth
    window.location.href = 'index.html';
    return;
  }
  loadCart();
  updateCartDisplay();
};

/* ================= LOAD CART ================= */
function loadCart() {
  const savedCart = sessionStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

/* ================= SAVE CART ================= */
function saveCart() {
  sessionStorage.setItem('cart', JSON.stringify(cart));
}

/* ================= UPDATE CART DISPLAY ================= */
function updateCartDisplay() {
  const cartItemsDiv = document.getElementById("cart-items");
  
  if (cart.length === 0) {
    cartItemsDiv.innerHTML = `
      <div class="empty-cart">
        <h3>Your cart is empty</h3>
        <p>Add some books from the store to get started!</p>
        <button class="view-cart-btn" onclick="goToStore()">🏠 Go to Store</button>
      </div>
    `;
  } else {
    cartItemsDiv.innerHTML = cart.map((item, index) => `
      <div class="cart-item-full">
        <div class="item-image">
          <img src="${item.image || 'https://via.placeholder.com/100x150/667eea/ffffff?text=Book'}" alt="${item.title}">
        </div>
        <div class="item-details">
          <h4>${item.title}</h4>
          <p>Price: ₹${item.price}</p>
          <div class="qty-control">
            <button onclick="updateQuantity(${index}, -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="updateQuantity(${index}, 1)">+</button>
          </div>
        </div>
        <div class="item-total">
          <h4>₹${item.price * item.qty}</h4>
          <button class="remove-btn" onclick="removeItem(${index})">🗑️ Remove</button>
        </div>
      </div>
    `).join('');
  }
  
  updateSummary();
}

/* ================= UPDATE SUMMARY ================= */
function updateSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;
  
  document.getElementById("subtotal").textContent = subtotal;
  document.getElementById("tax").textContent = tax;
  document.getElementById("total").textContent = total;
}

/* ================= UPDATE QUANTITY ================= */
function updateQuantity(index, delta) {
  cart[index].qty += delta;
  
  if (cart[index].qty <= 0) {
    removeItem(index);
  } else {
    saveCart();
    updateCartDisplay();
  }
}

/* ================= REMOVE ITEM ================= */
function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartDisplay();
}

/* ================= CLEAR CART ================= */
function clearCart() {
  if (confirm("Are you sure you want to clear your entire cart?")) {
    cart = [];
    saveCart();
    updateCartDisplay();
    showNotification("Cart cleared successfully!", "success");
  }
}

/* ================= PLACE ORDER ================= */
function placeOrder() {
  if (cart.length === 0) {
    showNotification("Your cart is empty!", "error");
    return;
  }

  const orderItems = cart.map(item => ({
    title: item.title,
    price: item.price,
    qty: item.qty
  }));

  fetch("/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: currentUser,
      items: orderItems
    })
  })
  .then(() => {
    showNotification("Order placed successfully!", "success");
    cart = [];
    saveCart();
    updateCartDisplay();
    setTimeout(() => {
      goToOrders();
    }, 2000);
  })
  .catch(err => {
    console.error('Error placing order:', err);
    showNotification("Error placing order. Please try again.", "error");
  });
}

/* ================= NAVIGATION ================= */
function goToStore() {
  // Save cart before navigating
  saveCart();
  // Navigate to main store page (index.html)
  window.location.href = 'index.html';
}

function goToOrders() {
  window.location.href = 'orders.html';
}

/* ================= SHOW NOTIFICATION ================= */
function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 10px;
    color: white;
    font-weight: 500;
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    background: ${type === 'success' ? 'linear-gradient(135deg, #00c853, #00e676)' : 'linear-gradient(135deg, #ff6b6b, #ee5a24)'};
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'fadeOut 0.3s ease-out';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}
