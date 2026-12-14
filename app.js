'use strict';
const ICONS = {
  burger:'<path d="M3 10h18M3 15h18M5 19h14a2 2 0 0 0 2-2v-2M3 15v2a2 2 0 0 0 2 2M4 10c0-3.3 3.6-6 8-6s8 2.7 8 6M8.5 7h.01m7 .3h.01"/>',
  bag:'<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  whats:'<path d="M4 20l1.2-4.2a8.7 8.7 0 1 1 3 3L4 20z"/><path d="M9.2 8.7c-.9 1.8 2 4.8 3.8 5.6.8.4 1.8.4 2.2-.3l.3-.6-2-1.1-.7.7c-1-.4-1.9-1.2-2.4-2.2l.6-.7-.9-1.9-.9.5z"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg>`;
const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt = new Intl.NumberFormat('ar', {maximumFractionDigits:2, numberingSystem:'arab'});
const num = n => fmt.format(n);
const money = n => `${num(n)} ${STORE.currency}`;
const detailLink = meal => `details.html?meal=${encodeURIComponent(meal.id)}`;
const map = new Map(MENU.map(meal => [meal.id, meal]));
const cartKey = 'laqma.cart.v1';
const maxQty = 99;
let cart = Object.create(null);
let toastTimeout;
let category = 'all';
let cartError = '';
function decodeCart(raw) {
  const clean = Object.create(null);
  try {
    const parsed = JSON.parse(raw || '{}');
    for (const id of map.keys()) if (Number.isInteger(parsed?.[id]) && parsed[id] > 0) clean[id] = Math.min(parsed[id], maxQty);
  } catch { /* Fresh or unreadable cart. */ }
  return clean;
}
function loadCart() {
  try { const raw = localStorage.getItem(cartKey); if (raw !== null) return decodeCart(raw); } catch { /* Storage may be disabled. */ }
  try { if (window.name.startsWith(`${cartKey}:`)) return decodeCart(window.name.slice(cartKey.length + 1)); } catch { /* Continue without persistence. */ }
  return Object.create(null);
}
cart = loadCart();
function saveCart() {
  const raw = JSON.stringify(cart);
  try { localStorage.setItem(cartKey, raw); } catch { /* Use the same-tab fallback. */ }
  try { window.name = `${cartKey}:${raw}`; } catch { /* Continue without persistence. */ }
}
const stats = () => Object.entries(cart).reduce((a, [id, qty]) => ({count:a.count+qty,total:a.total+qty*map.get(id).price}), {count:0,total:0});
const btnAdd = meal => `<button class="btn primary" type="button" data-action="add" data-id="${esc(meal.id)}" aria-label="إضافة ${esc(meal.name)} للسلة">${icon('plus')} إضافة للسلة</button>`;
$('#header').innerHTML = `<div class="nav wrap"><a class="brand" href="index.html" aria-label="${esc(STORE.name)}، الرئيسية"><span class="brand-mark">${icon('burger')}</span><span><strong>${esc(STORE.name)}</strong><small>LAQMA</small></span></a><div class="nav-links"><a class="nav-label" href="index.html#menu">المنيو</a><button type="button" class="header-cart" data-action="open" aria-haspopup="dialog">${icon('bag')} السلة <span class="bubble" id="head-count">٠</span></button></div></div>`;
$('#footer').innerHTML = `<div class="wrap foot"><span><b>${esc(STORE.name)}</b> · منيو الوجبات السريعة</span><span>نسخة تجريبية: الصور والأصناف والأسعار للعرض.</span></div>`;
$('#cart-ui').innerHTML = `<aside class="order-bar" aria-label="ملخص الطلب"><div class="wrap order-inner"><button class="order-summary" type="button" data-action="open" aria-haspopup="dialog">${icon('bag')} <span><strong id="order-count">السلة فارغة</strong><small id="bar-total"></small></span></button><button type="button" class="btn primary checkout" data-action="checkout" disabled>${icon('whats')} اطلب عبر واتساب</button></div></aside>
<dialog class="cart-dialog" aria-labelledby="cart-title"><div class="cart-head"><h2 id="cart-title">سلة الطلبات</h2><button type="button" class="close" aria-label="إغلاق السلة" data-action="close" autofocus>×</button></div><ul class="cart-list" id="cart-list"></ul><div class="cart-bottom"><div class="total"><span>إجمالي الأصناف</span><b class="price" id="cart-total"></b></div><button type="button" class="btn primary checkout" data-action="checkout" disabled>${icon('whats')} اطلب عبر واتساب</button><p class="note" id="cart-note" aria-live="polite"></p></div></dialog><div class="toast" role="status" aria-live="polite"></div>`;
const dialog = $('.cart-dialog');
const cartList = $('#cart-list');
const phoneIsSet = () => /^[1-9]\d{7,14}$/.test(WHATSAPP_NUMBER);
function renderCart() {
  const {count,total} = stats();
  $('#head-count').textContent = num(count);
  $('#order-count').textContent = count ? `في السلة: ${num(count)}` : 'السلة فارغة';
  $('#bar-total').textContent = count ? `إجمالي الأصناف: ${money(total)}` : 'اختار من المنيو وابدأ طلبك';
  $('#cart-total').textContent = money(total);
  document.querySelectorAll('.checkout').forEach(btn => {btn.disabled = !count;});
  const focus = cartList.contains(document.activeElement) ? document.activeElement.dataset : null;
  cartList.innerHTML = !count ? '<li class="cart-empty">لسه ما أضفتش حاجة. اختار وجبتك من المنيو.</li>' : Object.entries(cart).map(([id, qty]) => {
    const meal = map.get(id);
    return `<li class="cart-row"><img src="${esc(meal.image)}" alt="" width="56" height="53"><div class="cart-product"><strong>${esc(meal.name)}</strong><span class="price">${esc(money(meal.price * qty))}</span><button class="remove-btn" type="button" data-action="remove" data-id="${esc(id)}" aria-label="حذف ${esc(meal.name)}">حذف</button></div><div class="qty"><button type="button" data-action="plus" data-id="${esc(id)}" aria-label="زيادة كمية ${esc(meal.name)}">+</button><b>${num(qty)}</b><button type="button" data-action="minus" data-id="${esc(id)}" aria-label="تقليل كمية ${esc(meal.name)}">−</button></div></li>`;
  }).join('');
  if (focus) (Array.from(cartList.querySelectorAll('button')).find(b => b.dataset.id === focus.id && b.dataset.action === focus.action) || $('.close', dialog)).focus();
  const note = $('#cart-note');
  note.classList.toggle('error', Boolean(cartError));
  note.textContent = cartError || (count && !phoneIsSet() ? 'الطلب غير متاح في النسخة التجريبية حتى يُضاف رقم واتساب المطعم.' : 'ستفتح رسالة جاهزة للمراجعة والإرسال في واتساب. لا يوجد دفع على الموقع.');
}
function renderMenu() {
  const filters = $('#filters');
  for (const [key,label] of Object.entries({all:'الكل', ...CATEGORIES})) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'chip'; button.dataset.action = 'filter'; button.dataset.id = key; button.textContent = label;
    filters.append(button);
  }
  renderProducts();
}
function renderProducts() {
  document.querySelectorAll('.chip').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.id === category));
  const meals = MENU.filter(meal => category === 'all' || meal.category === category);
  $('#menu-count').textContent = `عدد الأصناف: ${num(meals.length)}`;
  $('#products').innerHTML = meals.map((meal, i) => `<article class="meal"><a class="meal-photo" aria-label="تفاصيل ${esc(meal.name)}" href="${detailLink(meal)}"><img src="${esc(meal.image)}" alt="${esc(meal.alt)}" ${i > 2 ? 'loading="lazy"' : ''}>${meal.label ? `<span class="meal-tag">${esc(meal.label)}</span>` : ''}</a><div class="meal-copy"><div class="meal-line"><h3>${esc(meal.name)}</h3><span class="price">${esc(money(meal.price))}</span></div><p>${esc(meal.description)}</p><div class="actions">${btnAdd(meal)}<a class="btn outline" href="${detailLink(meal)}" aria-label="تفاصيل ${esc(meal.name)}">التفاصيل</a></div></div></article>`).join('') || '<p class="empty-menu">لا توجد أصناف في هذا القسم حالياً.</p>';
}
function renderDetails() {
  const meal = map.get(new URLSearchParams(location.search).get('meal'));
  if (!meal) { $('#detail').innerHTML = '<div class="empty-page"><h1>الوجبة غير موجودة</h1><p>ارجع للمنيو واختار وجبة تانية.</p></div>'; return; }
  document.title = `${meal.name} | ${STORE.name}`;
  $('#detail').innerHTML = `<article class="detail-panel"><div class="detail-copy"><div class="section-kicker">${esc(CATEGORIES[meal.category] || 'المنيو')}</div><h1>${esc(meal.name)}</h1><span class="price">${esc(money(meal.price))}</span><p>${esc(meal.description)}</p><div class="spec"><strong>الحجم</strong><span>${esc(meal.size)}</span></div><strong>المكوّنات</strong><ul class="ingredient-list">${meal.ingredients.map(part => `<li>${esc(part)}</li>`).join('')}</ul>${btnAdd(meal)}</div><img class="detail-photo" src="${esc(meal.image)}" alt="${esc(meal.alt)}"></article>`;
}
function notify(text) {
  const toast = $('.toast');
  toast.textContent = text;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {toast.textContent = '';}, 2400);
}
function openCart() { if (!dialog.open) dialog.showModal(); }
function checkout() {
  const {count,total} = stats();
  if (!count) return;
  if (!phoneIsSet()) {
    cartError = 'لا يمكن فتح واتساب الآن. يلزم إضافة رقم واتساب المطعم في إعدادات الموقع.';
    openCart(); renderCart(); return;
  }
  const lines = Object.entries(cart).map(([id,qty]) => `• ${map.get(id).name} × ${num(qty)} = ${money(map.get(id).price*qty)}`);
  const message = [`مرحبًا ${STORE.name}، أريد طلب:`, '', ...lines, '', `إجمالي الأصناف: ${money(total)}`, 'يرجى تأكيد الطلب والتوفر وتكلفة التوصيل إن وجدت.'].join('\n');
  const link = new URL(`https://wa.me/${WHATSAPP_NUMBER}`);
  link.searchParams.set('text', message);
  // Use percent encoding for spaces for compatibility across WhatsApp clients.
  const url = link.href.replace(/\+/g, '%20');
  const handoff = document.createElement('a');
  handoff.href = url; handoff.target = '_blank'; handoff.rel = 'noopener noreferrer'; handoff.click();
}
document.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } return; }
  const {action,id} = control.dataset;
  if (action === 'filter') { category = id; renderProducts(); return; }
  if (action === 'open') { cartError = ''; renderCart(); openCart(); return; }
  if (action === 'close') { dialog.close(); return; }
  if (action === 'checkout') { checkout(); return; }
  if (!map.has(id)) return;
  if (action === 'add' || action === 'plus') {
    if ((cart[id] || 0) < maxQty) { cart[id] = (cart[id] || 0) + 1; if (action === 'add') notify(`أضفنا ${map.get(id).name} للسلة`); }
    else if (action === 'add') notify('وصلت للحد الأقصى من هذا الصنف.');
  } else if (action === 'minus') { if (cart[id] > 1) cart[id]--; else delete cart[id]; }
  else if (action === 'remove') delete cart[id];
  cartError = '';
  saveCart(); renderCart();
});
window.addEventListener('pageshow', () => {cart = loadCart(); renderCart();});
window.addEventListener('storage', event => {if (event.key === cartKey && event.newValue !== null) {cart = decodeCart(event.newValue); renderCart();}});
if (document.body.dataset.page === 'menu') renderMenu(); else renderDetails();
renderCart();
