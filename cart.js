// --- CẤU HÌNH HỆ THỐNG ---
const CART_STORAGE_KEY = "myphamdepCart";
const BASE_SHIPPING_FEE = 30000;

/**
 * Định dạng số sang tiền tệ VND
 * @param {number} number
 */
const formatCurrency = (number) => {
  return number.toLocaleString("vi-VN") + " VND";
};

// --- QUẢN LÝ LOCAL STORAGE ---
const getCart = () => {
  const cartString = localStorage.getItem(CART_STORAGE_KEY);
  return cartString ? JSON.parse(cartString) : [];
};

const saveCart = (cart) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
};

// --- 1. CẬP NHẬT HEADER (Dùng cho tất cả các trang) ---
const updateCartHeader = () => {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartLink = document.querySelector(".cart-icon-link");
  if (cartLink) {
    cartLink.innerHTML = `🛒 Giỏ Hàng (${totalItems})`;
  }
};

// --- 2. XỬ LÝ THÊM VÀO GIỎ HÀNG (Dùng cho cả Trang chủ & Trang chi tiết) ---
const handleAddToCart = (e) => {
  const btn = e.target.closest(".add-to-cart-btn"); // Đảm bảo lấy đúng nút dù bấm trúng icon bên trong
  if (!btn) return;

  // Lấy dữ liệu từ thuộc tính data- của HTML
  const productData = {
    id: btn.dataset.id,
    name: btn.dataset.name,
    price: parseInt(btn.dataset.price),
    image: btn.dataset.image || btn.dataset.img, // Hỗ trợ cả 2 cách đặt tên cũ và mới
    quantity: 1,
  };

  const cart = getCart();
  const existingItemIndex = cart.findIndex(
    (item) => item.id === productData.id
  );

  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += 1;
  } else {
    cart.push(productData);
  }

  saveCart(cart);
  updateCartHeader();

  // Thông báo thân thiện thay vì alert đơn điệu (có thể tùy biến sau)
  alert(`Đã thêm "${productData.name}" vào giỏ hàng thành công!`);
};

// --- 3. HIỂN THỊ GIỎ HÀNG (Chỉ dùng cho giohang.html) ---

const createCartItemHTML = (item) => {
  const itemSubtotal = item.price * item.quantity;
  return `
    <div class="cart-item" data-id="${item.id}">
      <div class="item-image">
        <img src="${item.image || "img/placeholder.jpg"}" alt="${item.name}" />
      </div>
      <div class="item-details">
        <h4>${item.name}</h4>
        <p class="item-price">${formatCurrency(item.price)}</p>
        <button class="remove-btn">Xóa khỏi giỏ</button>
      </div>
      <div class="item-quantity">
        <label>Số lượng:</label>
        <div class="quantity-controls">
          <input type="number" value="${item.quantity}" min="1" max="50" 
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

  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 50px;">
        <p style="font-size: 1.2em; color: #666;">Giỏ hàng của bạn đang trống.</p>
        <a href="index.html" class="btn-back" style="display:inline-block; margin-top:20px; color: var(--primary);">← Quay lại mua sắm</a>
      </div>`;
    if (shippingLine) shippingLine.style.display = "none";
  } else {
    let totalSubtotal = 0;
    let totalCount = 0;

    container.innerHTML =
      cart
        .map((item) => {
          totalSubtotal += item.price * item.quantity;
          totalCount += item.quantity;
          return createCartItemHTML(item);
        })
        .join("") +
      `<p class="continue-shopping"><a href="index.html">← Tiếp tục mua sắm</a></p>`;

    // Tính toán phí ship
    const shippingFee = totalCount > 0 ? BASE_SHIPPING_FEE : 0;

    // Cập nhật giao diện thanh toán
    if (subtotalElement)
      subtotalElement.textContent = formatCurrency(totalSubtotal);
    if (shippingFeeElement)
      shippingFeeElement.textContent = formatCurrency(shippingFee);
    if (totalAmountElement)
      totalAmountElement.textContent = formatCurrency(
        totalSubtotal + shippingFee
      );
    if (countSummaryElement)
      countSummaryElement.textContent = `Tổng tiền hàng (${totalCount} sản phẩm):`;
    if (shippingLine) shippingLine.style.display = "flex";
  }

  updateCartHeader();
};

// --- 4. LẮNG NGHE SỰ KIỆN TƯƠNG TÁC ---
const setupCartListeners = () => {
  const container = document.getElementById("cart-items-container");
  if (!container) return;

  // Xử lý Xóa sản phẩm
  container.addEventListener("click", (e) => {
    if (e.target.classList.contains("remove-btn")) {
      const itemId = e.target.closest(".cart-item").dataset.id;
      let cart = getCart().filter((item) => item.id !== itemId);
      saveCart(cart);
      renderCart();
    }
  });

  // Xử lý thay đổi số lượng
  container.addEventListener("change", (e) => {
    if (e.target.classList.contains("quantity-input")) {
      const itemId = e.target.dataset.id;
      let newQty = parseInt(e.target.value);

      if (isNaN(newQty) || newQty < 1) newQty = 1;

      let cart = getCart();
      const item = cart.find((i) => i.id === itemId);
      if (item) {
        item.quantity = newQty;
        saveCart(cart);
        renderCart();
      }
    }
  });
};

// --- KHỞI CHẠY ---
document.addEventListener("DOMContentLoaded", () => {
  // Gán sự kiện cho tất cả nút "Thêm vào giỏ" trên trang
  document.body.addEventListener("click", (e) => {
    if (e.target.closest(".add-to-cart-btn")) {
      handleAddToCart(e);
    }
  });

  // Kiểm tra nếu đang ở trang giỏ hàng
  if (document.getElementById("cart-items-container")) {
    renderCart();
    setupCartListeners();
  } else {
    updateCartHeader();
  }
});
