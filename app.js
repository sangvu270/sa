/**
 * app.js
 * - Quản lý giỏ hàng (thêm/xóa/sửa số lượng, cập nhật header, render giỏ hàng)
 * - Quản lý thanh toán (render tóm tắt đơn, kiểm tra form, tạo đơn hàng demo)
 *
 * Lưu ý: Dữ liệu giỏ hàng dùng localStorage key: "myphamdepCart" (đúng theo cart.js cũ)
 */

// ===== CẤU HÌNH =====
const CART_STORAGE_KEY = "myphamdepCart";
const BASE_SHIPPING_FEE = 30000;
const LAST_ORDER_KEY = "myphamdepLastOrder";

// ===== TIỆN ÍCH =====
const formatCurrency = (number) => {
  const n = Number(number) || 0;
  return n.toLocaleString("vi-VN") + " VND";
};

const formatCurrencySymbol = (number) => {
  const n = Number(number) || 0;
  return n.toLocaleString("vi-VN") + "₫";
};

// ===== LOCAL STORAGE (CART) =====
const getCart = () => {
  const cartString = localStorage.getItem(CART_STORAGE_KEY);
  try {
    return cartString ? JSON.parse(cartString) : [];
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart || []));
};

// ===== HEADER: CẬP NHẬT SỐ LƯỢNG GIỎ =====
const updateCartHeader = () => {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const cartLink = document.querySelector(".cart-icon-link");
  if (cartLink) {
    cartLink.innerHTML = `🛒 Giỏ Hàng (${totalItems})`;
  }
};

// ===== THÊM VÀO GIỎ =====
const handleAddToCart = (e) => {
  const btn = e.target.closest(".add-to-cart-btn");
  if (!btn) return;

  const productData = {
    id: btn.dataset.id,
    name: btn.dataset.name,
    price: parseInt(btn.dataset.price, 10) || 0,
    image: btn.dataset.image || btn.dataset.img || "",
    quantity: 1,
  };

  if (!productData.id || !productData.name) {
    alert("Thiếu dữ liệu sản phẩm (data-id, data-name).");
    return;
  }

  const cart = getCart();
  const existingItemIndex = cart.findIndex((item) => item.id === productData.id);

  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity = (Number(cart[existingItemIndex].quantity) || 0) + 1;
  } else {
    cart.push(productData);
  }

  saveCart(cart);
  updateCartHeader();
  alert(`Đã thêm "${productData.name}" vào giỏ hàng thành công!`);
};

// ===== RENDER GIỎ HÀNG (giohang.html) =====
const createCartItemHTML = (item) => {
  const qty = Number(item.quantity) || 0;
  const price = Number(item.price) || 0;
  const itemSubtotal = price * qty;

  return `
    <div class="cart-item" data-id="${item.id}">
      <div class="item-image">
        <img src="${item.image || "img/placeholder.jpg"}" alt="${item.name || ""}" />
      </div>
      <div class="item-details">
        <h4>${item.name || ""}</h4>
        <p class="item-price">${formatCurrency(price)}</p>
        <button class="remove-btn">Xóa khỏi giỏ</button>
      </div>
      <div class="item-quantity">
        <label>Số lượng:</label>
        <div class="quantity-controls">
          <input type="number" value="${qty}" min="1" max="50"
                 class="quantity-input" data-id="${item.id}" />
        </div>
      </div>
      <div class="item-subtotal">
        <span class="subtotal-label">Thành tiền:</span>
        <span class="subtotal-amount">${formatCurrency(itemSubtotal)}</span>
      </div>
    </div>
  `;
};

const renderCart = () => {
  const container = document.getElementById("cart-items-container");
  if (!container) return;

  const cart = getCart();
  const subtotalElement = document.querySelector(".subtotal-summary");
  const totalAmountElement = document.querySelector(".total-amount");
  const countSummaryElement = document.querySelector(".count-summary");
  const shippingFeeElement = document.querySelector(".shipping-fee");
  const shippingLine = document.querySelector(".shipping-line");

  if (!cart.length) {
    container.innerHTML = `
      <div style="text-align: center; padding: 50px;">
        <p style="font-size: 1.2em; color: #666;">Giỏ hàng của bạn đang trống.</p>
        <a href="index.html" class="btn-back" style="display:inline-block; margin-top:20px; color: var(--primary);">← Quay lại mua sắm</a>
      </div>`;
    if (shippingLine) shippingLine.style.display = "none";
    if (subtotalElement) subtotalElement.textContent = formatCurrency(0);
    if (shippingFeeElement) shippingFeeElement.textContent = formatCurrency(0);
    if (totalAmountElement) totalAmountElement.textContent = formatCurrency(0);
    updateCartHeader();
    return;
  }

  let totalSubtotal = 0;
  let totalCount = 0;

  container.innerHTML =
    cart
      .map((item) => {
        const qty = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;
        totalSubtotal += price * qty;
        totalCount += qty;
        return createCartItemHTML(item);
      })
      .join("") +
    `<p class="continue-shopping"><a href="index.html">← Tiếp tục mua sắm</a></p>`;

  const shippingFee = totalCount > 0 ? BASE_SHIPPING_FEE : 0;

  if (subtotalElement) subtotalElement.textContent = formatCurrency(totalSubtotal);
  if (shippingFeeElement) shippingFeeElement.textContent = formatCurrency(shippingFee);
  if (totalAmountElement) totalAmountElement.textContent = formatCurrency(totalSubtotal + shippingFee);
  if (countSummaryElement) countSummaryElement.textContent = `Tổng tiền hàng (${totalCount} sản phẩm):`;
  if (shippingLine) shippingLine.style.display = "flex";

  updateCartHeader();
};

const setupCartListeners = () => {
  const container = document.getElementById("cart-items-container");
  if (!container) return;

  // Xóa sản phẩm
  container.addEventListener("click", (e) => {
    if (e.target.classList.contains("remove-btn")) {
      const row = e.target.closest(".cart-item");
      const itemId = row ? row.dataset.id : null;
      if (!itemId) return;

      const cart = getCart().filter((item) => item.id !== itemId);
      saveCart(cart);
      renderCart();
    }
  });

  // Đổi số lượng
  container.addEventListener("change", (e) => {
    if (e.target.classList.contains("quantity-input")) {
      const itemId = e.target.dataset.id;
      let newQty = parseInt(e.target.value, 10);
      if (isNaN(newQty) || newQty < 1) newQty = 1;

      const cart = getCart();
      const item = cart.find((i) => i.id === itemId);
      if (item) {
        item.quantity = newQty;
        saveCart(cart);
        renderCart();
      }
    }
  });
};

// ===== THANH TOÁN (thanhtoan.html) =====
const initCheckout = () => {
  const itemsContainer = document.querySelector(".order-items");
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shipping");
  const totalEl = document.getElementById("total");
  const orderBtn = document.querySelector(".btn-order");

  if (!itemsContainer || !subtotalEl || !shippingEl || !totalEl || !orderBtn) return;

  const cart = getCart();
  const shippingFee = cart.length ? BASE_SHIPPING_FEE : 0;

  let subtotal = 0;

  // Render items
  itemsContainer.innerHTML = "";

  if (!cart.length) {
    itemsContainer.innerHTML = `<p>Giỏ hàng trống</p>`;
    subtotalEl.textContent = formatCurrencySymbol(0);
    shippingEl.textContent = formatCurrencySymbol(0);
    totalEl.textContent = formatCurrencySymbol(0);
    return;
  }

  cart.forEach((item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.price) || 0;
    const lineTotal = qty * price;
    subtotal += lineTotal;

    const div = document.createElement("div");
    div.className = "order-item";
    div.innerHTML = `
      <span>${item.name || ""} x ${qty}</span>
      <span>${formatCurrencySymbol(lineTotal)}</span>
    `;
    itemsContainer.appendChild(div);
  });

  subtotalEl.textContent = formatCurrencySymbol(subtotal);
  shippingEl.textContent = formatCurrencySymbol(shippingFee);
  totalEl.textContent = formatCurrencySymbol(subtotal + shippingFee);

  // Submit order
  orderBtn.addEventListener("click", () => {
    const fullnameEl = document.getElementById("fullname");
    const phoneEl = document.getElementById("phone");
    const addressEl = document.getElementById("address");
    const noteEl = document.getElementById("note");
    const payment = document.querySelector("input[name='payment']:checked");

    const name = fullnameEl ? fullnameEl.value.trim() : "";
    const phone = phoneEl ? phoneEl.value.trim() : "";
    const address = addressEl ? addressEl.value.trim() : "";
    const note = noteEl ? noteEl.value.trim() : "";

    if (!name || !phone || !address || !payment) {
      alert("Vui lòng nhập đầy đủ thông tin và chọn phương thức thanh toán");
      return;
    }

    const order = {
      id: "DH" + Date.now(),
      customer: { name, phone, address, note },
      payment: payment.value,
      items: cart,
      subtotal,
      shipping: shippingFee,
      total: subtotal + shippingFee,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    localStorage.removeItem(CART_STORAGE_KEY);

    alert("Đặt hàng thành công!");
    window.location.href = "index.html";
  });
};

// ===== KHỞI CHẠY CHUNG =====
document.addEventListener("DOMContentLoaded", () => {
  // Add-to-cart trên mọi trang
  document.body.addEventListener("click", (e) => {
    if (e.target.closest(".add-to-cart-btn")) handleAddToCart(e);
  });

  // Trang giỏ hàng
  if (document.getElementById("cart-items-container")) {
    renderCart();
    setupCartListeners();
  } else {
    updateCartHeader();
  }

  // Trang thanh toán
  initCheckout();
});
