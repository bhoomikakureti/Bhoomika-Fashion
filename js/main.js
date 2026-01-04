// ==================================
// STATIC PRODUCT DATA (TEMPORARY)
// ==================================
const products = [
  {
    id: 1,
    name: "Silk Saree",
    price: 1999,
    category: "Sarees",
    images: [
      "https://picsum.photos/400/500?random=1",
      "https://picsum.photos/400/500?random=2",
      "https://picsum.photos/400/500?random=3",
      "https://picsum.photos/400/500?random=4"
    ],
    description: "Premium silk saree with elegant design."
  },
  {
    id: 2,
    name: "Cotton Saree",
    price: 1299,
    category: "Sarees",
    images: [
      "https://picsum.photos/400/500?random=5",
      "https://picsum.photos/400/500?random=6",
      "https://picsum.photos/400/500?random=7"
    ],
    description: "Lightweight cotton saree perfect for daily wear."
  }
];

// ==================================
// HEADER: CART COUNT
// ==================================
const cartCountEl = document.getElementById("cartCount");

if (cartCountEl) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  let count = 0;
  cart.forEach(item => count += item.qty);
  cartCountEl.innerText = count;
}

// ==================================
// HOME PAGE: CATEGORY CLICK
// ==================================
const categoryCards = document.querySelectorAll(".category-card");

if (categoryCards.length > 0) {
  categoryCards.forEach(card => {
    card.addEventListener("click", () => {
      const categoryName = card.querySelector("h3").innerText;
      window.location.href = `category.html?cat=${categoryName}`;
    });
  });
}

// ==================================
// CATEGORY PAGE: SHOW PRODUCTS
// ==================================
const categoryTitle = document.getElementById("categoryTitle");
const productGrid = document.getElementById("productGrid");

if (categoryTitle && productGrid) {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("cat");

  if (category) {
    categoryTitle.innerText = category;

    products
      .filter(p => p.category === category)
      .forEach(product => {
        const div = document.createElement("div");
        div.className = "product-card";
        div.innerHTML = `
          <img src="${product.images[0]}">
          <div class="info">
            <h4>${product.name}</h4>
            <p>₹${product.price}</p>
          </div>
        `;

        div.onclick = () => {
          window.location.href = `product.html?id=${product.id}`;
        };

        productGrid.appendChild(div);
      });
  }
}

// ==================================
// PRODUCT PAGE: MULTIPLE IMAGES
// ==================================
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productDesc = document.getElementById("productDesc");
const mainProductImage = document.getElementById("mainProductImage");
const thumbnailRow = document.getElementById("thumbnailRow");

if (productName && productPrice && productDesc && mainProductImage && thumbnailRow) {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  const product = products.find(p => p.id == productId);

  if (product) {
    productName.innerText = product.name;
    productPrice.innerText = `₹${product.price}`;
    productDesc.innerText = product.description;
    mainProductImage.src = product.images[0];

    product.images.forEach(imgUrl => {
      const img = document.createElement("img");
      img.src = imgUrl;
      img.onclick = () => mainProductImage.src = imgUrl;
      thumbnailRow.appendChild(img);
    });
  }
}

// ==================================
// ADD TO CART
// ==================================
const addToCartBtn = document.getElementById("addToCartBtn");

if (addToCartBtn) {
  addToCartBtn.addEventListener("click", () => {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");
    const product = products.find(p => p.id == productId);

    if (!product) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existing = cart.find(item => item.id == product.id);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        qty: 1
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Product added to cart 🛒");
    location.reload();
  });
}

// ==================================
// CART PAGE
// ==================================
const cartItemsDiv = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");

if (cartItemsDiv && cartTotalEl) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let total = 0;

  cartItemsDiv.innerHTML = "";

  cart.forEach((item, index) => {
    total += item.price * item.qty;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${item.image}">
      <div>
        <h4>${item.name}</h4>
        <p>₹${item.price} × ${item.qty}</p>
      </div>
      <button>Remove</button>
    `;

    div.querySelector("button").onclick = () => {
      cart.splice(index, 1);
      localStorage.setItem("cart", JSON.stringify(cart));
      location.reload();
    };

    cartItemsDiv.appendChild(div);
  });

  cartTotalEl.innerText = `Total: ₹${total}`;
}

// ==================================
// CART → CHECKOUT
// ==================================
const checkoutBtn = document.getElementById("checkoutBtn");

if (checkoutBtn) {
  checkoutBtn.onclick = () => {
    window.location.href = "checkout.html";
  };
}

// ==================================
// CHECKOUT PAGE: SAVE ORDER + WHATSAPP
// ==================================
const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const address = document.getElementById("address").value;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    const order = {
      id: Date.now(),
      customerName: name,
      phone,
      address,
      items: cart,
      date: new Date().toLocaleString()
    };

    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));

    // Build WhatsApp message
    let message = `🛍️ *New Order Received*\n\n`;
    message += `👤 Name: ${name}\n`;
    message += `📞 Phone: ${phone}\n`;
    message += `📍 Address: ${address}\n\n`;
    message += `🧾 Items:\n`;

    let total = 0;
    cart.forEach(item => {
      total += item.price * item.qty;
      message += `- ${item.name} × ${item.qty}\n`;
    });

    message += `\n💰 Total: ₹${total}\n`;
    message += `🚚 Payment: Cash on Delivery`;

    // 👉 PUT YOUR MOM'S WHATSAPP NUMBER HERE
    const ADMIN_WHATSAPP = "919000899528"; // change this

    const whatsappURL =
      `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;

    localStorage.removeItem("cart");

    window.open(whatsappURL, "_blank");
    alert("Order placed successfully 🎉");
    window.location.href = "index.html";
  });
}

// ==================================
// ADMIN PAGE: SHOW ORDERS
// ==================================
const ordersContainer = document.getElementById("ordersContainer");

if (ordersContainer) {
  const orders = JSON.parse(localStorage.getItem("orders")) || [];

  if (orders.length === 0) {
    ordersContainer.innerHTML = "<p>No orders yet.</p>";
  } else {
    orders.forEach(order => {
      let total = 0;
      let itemsHTML = "";

      order.items.forEach(item => {
        total += item.price * item.qty;
        itemsHTML += `<li>${item.name} × ${item.qty}</li>`;
      });

      const div = document.createElement("div");
      div.style.border = "1px solid #ddd";
      div.style.padding = "15px";
      div.style.marginBottom = "20px";

      div.innerHTML = `
        <p><strong>Name:</strong> ${order.customerName}</p>
        <p><strong>Phone:</strong> ${order.phone}</p>
        <p><strong>Address:</strong> ${order.address}</p>
        <p><strong>Date:</strong> ${order.date}</p>
        <ul>${itemsHTML}</ul>
        <p><strong>Total:</strong> ₹${total}</p>
      `;

      ordersContainer.appendChild(div);
    });
  }
}
