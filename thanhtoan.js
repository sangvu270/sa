// thanhtoan.js - Trang thanh toán (demo)

const CART_STORAGE_KEY = "myphamdepCart"; // giống cart.js
const BASE_SHIPPING_FEE = 30000;

const formatCurrency = (number) => {
  return Number(number || 0).toLocaleString("vi-VN") + " VND";
};

const getCart = () => {
  const cartString = localStorage.getItem(CART_STORAGE_KEY);
  return cartString ? JSON.parse(cartString) : [];
};

const saveCart = (cart) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
};

function calcTotals(cart) {
  const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const shipping = totalCount > 0 ? BASE_SHIPPING_FEE : 0;
  const total = subtotal + shipping;
  return { totalCount, subtotal, shipping, total };
}

function renderSummary() {
  const cart = getCart();
  const { totalCount, subtotal, shipping, total } = calcTotals(cart);

  const countSummary = document.getElementById("countSummary");
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shipping");
  const totalEl = document.getElementById("total");
  const itemsEl = document.getElementById("orderItems");
  const payBtn = document.getElementById("payBtn");

  if (countSummary) countSummary.textContent = `Tổng tiền hàng (${totalCount} sản phẩm):`;
  if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
  if (shippingEl) shippingEl.textContent = formatCurrency(shipping);
  if (totalEl) totalEl.textContent = formatCurrency(total);

  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="empty-cart">
        <p>Giỏ hàng đang trống. Bạn vui lòng quay lại để chọn sản phẩm.</p>
        <a href="index.html" style="color: var(--primary); font-weight: 700;">Mua sắm ngay</a>
      </div>
    `;
    if (payBtn) {
      payBtn.disabled = true;
      payBtn.style.opacity = "0.6";
      payBtn.style.cursor = "not-allowed";
    }
    return;
  }

  itemsEl.innerHTML = cart
    .map((item) => {
      const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
      const img = item.image || item.img || "img/placeholder.jpg";
      return `
        <div class="order-item">
          <img src="${img}" alt="${item.name || "Sản phẩm"}" />
          <div>
            <p class="name">${item.name || "Sản phẩm"}</p>
            <p class="meta">${formatCurrency(item.price)} × ${item.quantity}</p>
          </div>
          <div class="right">${formatCurrency(lineTotal)}</div>
        </div>
      `;
    })
    .join("");
}

function validatePhone(phone) {
  // kiểm tra đơn giản: 9-11 chữ số
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 11;
}

function bindCheckout() {
  const form = document.getElementById("checkout-form");
  const successBox = document.getElementById("successBox");

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const cart = getCart();
    if (!cart.length) {
      alert("Giỏ hàng đang trống. Vui lòng chọn sản phẩm trước khi thanh toán.");
      return;
    }

    const fullName = document.getElementById("fullName")?.value?.trim();
    const phone = document.getElementById("phone")?.value?.trim();
    const city = document.getElementById("city")?.value?.trim();
    const address = document.getElementById("address")?.value?.trim();

    if (!fullName || !phone || !city || !address) {
      alert("Vui lòng điền đầy đủ thông tin giao hàng.");
      return;
    }

    if (!validatePhone(phone)) {
      alert("Số điện thoại chưa đúng định dạng. Vui lòng kiểm tra lại.");
      return;
    }

    // Lưu đơn hàng demo (tuỳ chọn) - bạn có thể thay bằng gọi API backend
    const order = {
      id: "MD" + Date.now(),
      createdAt: new Date().toISOString(),
      customer: {
        fullName,
        phone,
        email: document.getElementById("email")?.value?.trim() || "",
        city,
        address,
        note: document.getElementById("note")?.value?.trim() || "",
        paymentMethod: document.getElementById("paymentMethod")?.value || "COD",
      },
      cart,
      totals: calcTotals(cart),
    };

    // Lưu tạm để sau bạn muốn xem lại
    localStorage.setItem("myphamdepLastOrder", JSON.stringify(order));

    // Xoá giỏ hàng
    saveCart([]);

    // Cập nhật UI
    renderSummary();

    if (successBox) {
      successBox.style.display = "block";
      successBox.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // Cập nhật icon giỏ hàng trên header (cart.js có updateCartHeader nhưng không export)
    // nên ta tự cập nhật nhanh ở đây:
    const cartLink = document.querySelector(".cart-icon-link");
    if (cartLink) cartLink.textContent = "🛒 Giỏ Hàng (0)";

    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderSummary();
  bindCheckout();
});
