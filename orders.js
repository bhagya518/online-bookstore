let currentUser = "";

// Get user from session storage
window.onload = function() {
  currentUser = sessionStorage.getItem('currentUser') || "";
  if (!currentUser) {
    window.location.href = 'index.html';
    return;
  }
  loadOrders();
};

/* ================= LOAD ORDERS ================= */
function loadOrders() {
  fetch("/orders/" + currentUser)
    .then(res => res.json())
    .then(data => {
      const ordersDiv = document.getElementById("orders");
      
      if (data.length === 0) {
        ordersDiv.innerHTML = `
          <div class="empty-orders">
            <h3>No orders yet</h3>
            <p>You haven't placed any orders yet. Start shopping to see your order history here!</p>
            <button class="view-cart-btn" onclick="goToStore()">🏠 Go to Store</button>
          </div>
        `;
      } else {
        ordersDiv.innerHTML = data.map(order => {
          const orderTotal = order.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
          const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          
          return `
            <div class="order-item-full">
              <div class="order-header">
                <h3>📦 Order #${order._id ? order._id.toString().slice(-6) : Math.random().toString(36).substr(2, 6).toUpperCase()}</h3>
                <span class="order-date">${orderDate}</span>
              </div>
              <div class="order-items">
                ${order.items.map(item => `
                  <div class="order-item-detail">
                    <div class="item-info">
                      <h4>${item.title}</h4>
                      <p>₹${item.price} × ${item.qty}</p>
                    </div>
                    <p class="item-subtotal">₹${item.price * item.qty}</p>
                  </div>
                `).join('')}
              </div>
              <div class="order-footer">
                <div class="order-total">
                  <h4>Total: ₹${orderTotal}</h4>
                </div>
                <div class="order-status">
                  <span class="status-badge">✅ Delivered</span>
                </div>
              </div>
            </div>
          `;
        }).join('');
      }
    })
    .catch(err => {
      console.error('Error loading orders:', err);
      document.getElementById("orders").innerHTML = `
        <div class="error-message">
          <h3>Error loading orders</h3>
          <p>Please try again later.</p>
        </div>
      `;
    });
}

/* ================= NAVIGATION ================= */
function goToStore() {
  window.location.href = 'index.html';
}

function goToCart() {
  window.location.href = 'cart.html';
}
