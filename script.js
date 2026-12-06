// SMIU Bites - Canteen Ordering App
// All menu and cart data is stored in JavaScript arrays (no database).

const menuItems = [
  { id: 1, name: "Chicken Burger", category: "Meals", price: 280, emoji: "🍔", description: "Grilled chicken, lettuce and house sauce." },
  { id: 2, name: "Club Sandwich", category: "Meals", price: 320, emoji: "🥪", description: "A filling triple-layer campus favourite." },
  { id: 3, name: "Chicken Biryani", category: "Meals", price: 250, emoji: "🍛", description: "Aromatic rice with chicken and raita." },
  { id: 4, name: "French Fries", category: "Snacks", price: 150, emoji: "🍟", description: "Crispy fries with a pinch of seasoning." },
  { id: 5, name: "Samosa", category: "Snacks", price: 60, emoji: "🥟", description: "Golden pastry with a spicy filling." },
  { id: 6, name: "Chocolate Muffin", category: "Snacks", price: 120, emoji: "🧁", description: "A soft, sweet bite with chocolate." },
  { id: 7, name: "Cold Coffee", category: "Drinks", price: 180, emoji: "🥤", description: "Chilled coffee for your study break." },
  { id: 8, name: "Fresh Juice", category: "Drinks", price: 130, emoji: "🧃", description: "Refreshing seasonal fruit juice." },
  { id: 9, name: "Mineral Water", category: "Drinks", price: 50, emoji: "💧", description: "A cool bottle of drinking water." }
];

let cart = [];
const serviceFee = 20;

// Function with a parameter: find one menu item by its ID.
function findMenuItem(itemId) {
  return menuItems.find(item => item.id === Number(itemId));
}

// Function with a return value: calculate the cart subtotal.
function calculateSubtotal() {
  return cart.reduce((sum, cartItem) => sum + cartItem.price * cartItem.quantity, 0);
}

// Function with a return value: calculate the final total.
function calculateGrandTotal() {
  return cart.length === 0 ? 0 : calculateSubtotal() + serviceFee;
}

// Format rupee amounts consistently.
function formatPrice(amount) {
  return Number(amount).toLocaleString("en-PK");
}

// Add a product to the cart, or increase its quantity.
function addToCart(itemId) {
  const selectedItem = findMenuItem(itemId);
  if (!selectedItem) return;

  const existingItem = cart.find(cartItem => cartItem.id === selectedItem.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...selectedItem, quantity: 1 });
  }
  renderCart();
}

// Render menu cards based on search and category filters.
function renderMenu() {
  const searchText = $("#menuSearch").val().toLowerCase();
  const selectedCategory = $("#categoryFilter").val();

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchText) ||
      item.description.toLowerCase().includes(searchText);
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  $("#menuGrid").empty();
  if (filteredItems.length === 0) {
    $("#menuGrid").append('<div class="col-12"><p class="text-muted py-4">No menu items match your search.</p></div>');
    return;
  }

  filteredItems.forEach(item => {
    const card = `
      <div class="col-sm-6 col-xl-4">
        <article class="food-card">
          <div class="food-art" aria-hidden="true">${item.emoji}</div>
          <div class="food-info">
            <div class="food-category">${item.category}</div>
            <h3 class="food-name">${item.name}</h3>
            <p class="food-description">${item.description}</p>
            <div class="d-flex justify-content-between align-items-center">
              <span class="food-price">Rs. ${formatPrice(item.price)}</span>
              <button class="add-btn" type="button" data-item-id="${item.id}">Add +</button>
            </div>
          </div>
        </article>
      </div>`;
    $("#menuGrid").append(card); // jQuery dynamic append
  });
}

// Draw the cart and update its live totals.
function renderCart() {
  $("#cartItems").empty();

  cart.forEach(item => {
    const row = `
      <li class="list-group-item cart-row" data-cart-id="${item.id}">
        <div class="d-flex justify-content-between gap-2">
          <div>
            <div class="cart-item-name">${item.emoji} ${item.name}</div>
            <div class="cart-item-sub">Rs. ${formatPrice(item.price)} each</div>
          </div>
          <div class="text-end">
            <div class="fw-bold small">Rs. ${formatPrice(item.price * item.quantity)}</div>
            <button class="remove-btn remove-item" type="button" data-item-id="${item.id}">Remove</button>
          </div>
        </div>
        <div class="quantity-controls mt-2">
          <button class="quantity-btn decrease-item" type="button" data-item-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span class="small fw-bold">${item.quantity}</span>
          <button class="quantity-btn increase-item" type="button" data-item-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      </li>`;
    $("#cartItems").append(row);
  });

  const subtotal = calculateSubtotal();
  const total = calculateGrandTotal();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  $("#subtotal").text(formatPrice(subtotal));
  $("#serviceFee").text(cart.length ? formatPrice(serviceFee) : "0");
  $("#grandTotal").text(formatPrice(total));
  $("#cartCount, #navCartCount").text(count);
  $("#emptyCart").toggle(cart.length === 0);
  $("#checkoutBtn").prop("disabled", cart.length === 0);
}

// Prevent unsafe HTML when displaying form data.
function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

// jQuery ready: run after the document has loaded.
$(document).ready(function () {
  // Required selector examples: tag, ID, class, and attribute selector.
  $("body").addClass("page-ready");                    // tag selector
  $("#studentForm").attr("autocomplete", "on");      // ID selector + attr()
  $(".food-card").addClass("menu-card-ready");        // class selector (cards added later too)
  $('input[type="search"]').prop("spellcheck", false); // attribute selector + prop()

  renderMenu();
  renderCart();

  // Form validation: required fields, valid email, password 6+ characters.
  $("#studentForm").on("submit", function (event) {
    event.preventDefault();
    const name = $("#studentName").val().trim();
    const email = $("#studentEmail").val().trim();
    const password = $("#studentPassword").val();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let error = "";

    if (!name || !email || !password) {
      error = "Please complete all student detail fields.";
    } else if (!emailPattern.test(email)) {
      error = "Please enter a valid email address.";
    } else if (password.length < 6) {
      error = "Password must be at least 6 characters.";
    }

    if (error) {
      $("#studentMessage").removeClass("message-success").addClass("message-error").text(error).hide().fadeIn(250);
      return;
    }

    $("#studentMessage").removeClass("message-error").addClass("message-success")
      .text("Student details saved successfully.").hide().fadeIn(300);
  });

  // Click event: add a menu item to the cart.
  $("#menuGrid").on("click", ".add-btn", function () {
    const itemId = Number($(this).attr("data-item-id"));
    addToCart(itemId);
    $("#cart").stop().animate({ opacity: 0.72 }, 100).animate({ opacity: 1 }, 180);
  });

  // Click event: remove an item completely from the cart.
  $("#cartItems").on("click", ".remove-item", function () {
    const itemId = Number($(this).attr("data-item-id"));
    cart = cart.filter(item => item.id !== itemId);
    $(this).closest(".cart-row").fadeOut(220, function () {
      $(this).remove(); // jQuery dynamic remove
      renderCart();
    });
  });

  // Click events: update item quantity.
  $("#cartItems").on("click", ".increase-item, .decrease-item", function () {
    const itemId = Number($(this).attr("data-item-id"));
    const cartItem = cart.find(item => item.id === itemId);
    if (!cartItem) return;

    if ($(this).hasClass("increase-item")) {
      cartItem.quantity += 1;
    } else {
      cartItem.quantity -= 1;
      if (cartItem.quantity <= 0) {
        cart = cart.filter(item => item.id !== itemId);
      }
    }
    renderCart();
  });

  // Input and change events: live search and category filter (extra feature).
  $("#menuSearch").on("input", renderMenu);
  $("#categoryFilter").on("change", renderMenu);

  // Checkout button click: show Bootstrap modal and clear the demo cart.
  $("#checkoutBtn").on("click", function () {
    if (cart.length === 0) return;

    const total = calculateGrandTotal();
    const studentName = $("#studentName").val().trim();
    const customer = studentName ? escapeText(studentName) : "Student";
    $("#orderConfirmation").text(`${customer}, your demo order total is Rs. ${formatPrice(total)}.`);
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("orderModal"));
    modal.show();
    cart = [];
    renderCart();
  });

  // jQuery effects: fadeIn/fadeOut, slideToggle, animate.
  $(".hero-highlight").on("mouseover", function () {
    $(this).stop().animate({ marginTop: "-5px" }, 140);
  }).on("mouseout", function () {
    $(this).stop().animate({ marginTop: "0px" }, 140);
  });

  // Demonstrate slideToggle on the how-it-works section heading click.
  $("#how h2").css("cursor", "pointer").on("click", function () {
    $(".how-card").slideToggle(250);
  });

  // Change an attribute on navbar brand click.
  $(".navbar-brand").on("click", function () {
    $(this).attr("title", "SMIU Bites - Home");
  });
});
