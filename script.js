let currentUser = "";
let cart = [];

// Check for existing user session on page load
window.onload = function() {
  currentUser = sessionStorage.getItem('currentUser') || "";
  if (currentUser) {
    // User is already logged in, show store directly
    document.querySelector(".auth-box").classList.add("hidden");
    document.getElementById("store").classList.remove("hidden");
    loadBooks();
    updateCartDisplay();
  }
};

/* ================= REGISTER ================= */
function register() {
  fetch("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: document.getElementById("username").value,
      password: document.getElementById("password").value
    })
  })
  .then(res => res.text())
  .then(msg => {
    const authMsg = document.getElementById("auth-msg");
    if (msg === "Registered") {
      authMsg.textContent = "Registration successful! Please login.";
      authMsg.className = "success-message";
    } else {
      authMsg.textContent = msg;
      authMsg.className = "";
    }
  });
}

/* ================= LOGIN ================= */
function login() {
  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: document.getElementById("username").value,
      password: document.getElementById("password").value
    })
  })
  .then(res => res.text())
  .then(msg => {
    const authMsg = document.getElementById("auth-msg");
    if (msg === "success") {
      currentUser = document.getElementById("username").value;
      sessionStorage.setItem('currentUser', currentUser);
      document.querySelector(".auth-box").classList.add("hidden");
      document.getElementById("store").classList.remove("hidden");
      loadBooks();
      updateCartDisplay();
    } else {
      authMsg.textContent = "Login failed! Please check your credentials.";
      authMsg.className = "";
    }
  });
}

/* ================= LOAD BOOKS ================= */
function loadBooks() {
  fetch("/books")
    .then(res => res.json())
    .then(data => {
      const booksDiv = document.getElementById("books");
      booksDiv.innerHTML = "";

      data.forEach(book => {
        booksDiv.innerHTML += `
          <div class="book-card">
            <img src="${book.image}" alt="${book.title}" onerror="this.src='https://via.placeholder.com/140x200/667eea/ffffff?text=No+Cover'">
            <h4>${book.title}</h4>
            <p>₹${book.price}</p>

            <div class="qty-control">
              <button onclick="changeQty('${book.title}', ${book.price}, -1)">−</button>
              <span id="${book.title}-qty">0</span>
              <button onclick="changeQty('${book.title}', ${book.price}, 1)">+</button>
            </div>

            <button class="add-to-cart-btn" onclick="addToCart('${book.title}', ${book.price}, '${book.image}')">
              🛒 Add to Cart
            </button>
          </div>
        `;
      });
      
      // Load cart after books are displayed to restore quantities
      loadCartFromStorage();
    })
    .catch(err => {
      console.error('Error loading books:', err);
      document.getElementById("books").innerHTML = "<p style='color: #ff6b6b; text-align: center;'>Error loading books. Please try again.</p>";
    });
}

/* ================= LOAD CART FROM STORAGE ================= */
function loadCartFromStorage() {
  const savedCart = sessionStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
    // Update quantity displays
    cart.forEach(item => {
      const qtyElement = document.getElementById(`${item.title}-qty`);
      if (qtyElement) {
        qtyElement.innerText = item.qty;
      }
    });
  }
}

/* ================= SAVE CART TO STORAGE ================= */
function saveCartToStorage() {
  sessionStorage.setItem('cart', JSON.stringify(cart));
}

/* ================= QUANTITY CONTROL ================= */
function changeQty(title, price, delta) {
  let item = cart.find(i => i.title === title);

  if (!item && delta > 0) {
    // Get image from book card
    const qtyElement = document.getElementById(`${title}-qty`);
    if (!qtyElement) {
      console.error(`Quantity element not found for ${title}`);
      return;
    }
    const bookCard = qtyElement.closest('.book-card');
    const image = bookCard ? bookCard.querySelector('img').src : '';
    item = { title, price, qty: 0, image };
    cart.push(item);
  }

  if (item) {
    item.qty += delta;
    if (item.qty <= 0) {
      item.qty = 0;
      const index = cart.indexOf(item);
      if (index > -1) {
        cart.splice(index, 1);
      }
    }
    const qtyElement = document.getElementById(`${title}-qty`);
    if (qtyElement) {
      qtyElement.innerText = item.qty || 0;
    }
    updateCartDisplay();
    saveCartToStorage();
  }
}

/* ================= ADD TO CART ================= */
function addToCart(title, price, image) {
  let item = cart.find(i => i.title === title);
  if (!item || item.qty === 0) {
    showNotification("Please select quantity first!", "error");
    return;
  }
  
  // Update image if not present
  if (item && !item.image) {
    item.image = image;
  }
  
  showNotification(`${title} added to cart!`, "success");
  updateCartDisplay();
  saveCartToStorage();
}

/* ================= UPDATE CART DISPLAY ================= */
function updateCartDisplay() {
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  
  const cartCountElement = document.getElementById("cart-count");
  const cartTotalElement = document.getElementById("cart-total");
  
  if (cartCountElement) {
    cartCountElement.textContent = cartCount;
  }
  if (cartTotalElement) {
    cartTotalElement.textContent = cartTotal;
  }
}

/* ================= NAVIGATION ================= */
function goToCart() {
  saveCartToStorage();
  window.location.href = 'cart.html';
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

/* ================= ADD CSS ANIMATIONS ================= */
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
