// cart.module.js
const CART_KEY = "mypham_cart";

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCart();
  const total = cart.reduce((sum, p) => sum + p.quantity, 0);
  const cartLink = document.querySelector(".cart-icon-link");
  if (cartLink) {
    cartLink.textContent = `🛒 Giỏ Hàng (${total})`;
  }
}

function addToCart(btn) {
  const cart = getCart();

  const product = {
    id: btn.dataset.id,
    name: btn.dataset.name,
    price: Number(btn.dataset.price),
    image: btn.dataset.img,
    quantity: 1,
  };

  const existing = cart.find((p) => p.id === product.id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push(product);
  }

  saveCart(cart);
  updateCartCount();
  alert(`Đã thêm "${product.name}" vào giỏ hàng`);
}

function bindAddToCart() {
  document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindAddToCart();
  updateCartCount();
});
