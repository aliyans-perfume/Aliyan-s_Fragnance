// ===== EDIT YOUR SHOP HERE =====
const WHATSAPP = "923312931801";
// Write each price in rupees, for example price: 2500
const PRODUCTS = [
  { id: "azarmont",   name: "Azarmont",   for: "For Him", price: null },
  { id: "mid9",       name: "Mid 9",      for: "For Him", price: null },
  { id: "offiscore",  name: "Offiscore",  for: "For Him", price: null },
  { id: "florentine", name: "Florentine", for: "For Her", price: null }
];

const $ = id => document.getElementById(id);
const money = p => p ? "Rs. " + p.toLocaleString("en-PK") : "Price on WhatsApp";

let cart = {};
try { cart = JSON.parse(localStorage.getItem("aliyanCart")) || {}; } catch (e) {}

$("products").innerHTML = PRODUCTS.map(p => `
  <article class="card">
    <img src="images/${p.id}.jpg" alt="${p.name} perfume bottle" loading="lazy">
    <h3>${p.name}</h3>
    <p>${p.for}, 50ml</p>
    <p>${money(p.price)}</p>
    <button class="btn" data-add="${p.id}">Add to cart</button>
  </article>`).join("");

const chosen = () => PRODUCTS.filter(p => cart[p.id] > 0);

function totalText() {
  const list = chosen();
  if (list.some(p => !p.price)) return "Total: to be confirmed on WhatsApp";
  return "Total: " + "Rs. " + list.reduce((s, p) => s + p.price * cart[p.id], 0).toLocaleString("en-PK");
}

function render() {
  const list = chosen();
  $("count").textContent = list.reduce((s, p) => s + cart[p.id], 0);
  $("items").innerHTML = list.length ? list.map(p => `
    <div class="item row">
      <div><h3>${p.name}</h3><small>${money(p.price)}</small></div>
      <div class="qty">
        <button data-less="${p.id}" aria-label="Remove one ${p.name}">−</button>
        <span>${cart[p.id]}</span>
        <button data-add="${p.id}" aria-label="Add one ${p.name}">+</button>
      </div>
    </div>`).join("") : "<p>Your cart is empty. Add a perfume to order.</p>";
  $("total").textContent = list.length ? totalText() : "";
  try { localStorage.setItem("aliyanCart", JSON.stringify(cart)); } catch (e) {}
}

const toggle = open => document.body.classList.toggle("open", open);

document.addEventListener("click", e => {
  const { add, less } = e.target.dataset;
  if (add) {
    cart[add] = (cart[add] || 0) + 1;
    $("status").textContent = "";
    if (e.target.closest(".card")) toggle(true);
  }
  if (less) cart[less]--;
  if (add || less) render();
});
$("openCart").onclick = () => toggle(true);
$("closeCart").onclick = $("shade").onclick = () => toggle(false);
document.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });

$("order").addEventListener("submit", e => {
  e.preventDefault();
  if (!chosen().length) {
    $("status").textContent = "Add a perfume to your cart first.";
    return;
  }
  const f = Object.fromEntries(new FormData(e.target));
  const lines = chosen().map(p => `• ${p.name} (${p.for}, 50ml) x ${cart[p.id]}`);
  const message = [
    "Assalam o Alaikum, I want to place an order at Aliyan's Perfume.",
    "", ...lines, "", totalText(), "",
    "Name: " + f.name,
    "Phone: " + f.phone,
    "City: " + f.city,
    "Address: " + f.address,
    f.note ? "Message: " + f.note : ""
  ].join("\n").trim();
  $("status").textContent = "Opening WhatsApp. Press send there to complete your order.";
  location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
});

// Big title: letters appear one by one, then disappear one by one
$("typed").innerHTML = ["Aliyan's", "Perfume"].map(w =>
  `<span class="word" aria-hidden="true">${[...w].map(c => `<i>${c}</i>`).join("")}</span>`).join("");
const letters = [...document.querySelectorAll(".word i")];
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  letters.forEach(l => l.classList.add("on"));
} else {
  let i = 0, showing = true;
  (function step() {
    letters[i].classList.toggle("on", showing);
    i++;
    let wait = 160;
    if (i === letters.length) { i = 0; wait = showing ? 2000 : 500; showing = !showing; }
    setTimeout(step, wait);
  })();
}

$("year").textContent = new Date().getFullYear();
render();
