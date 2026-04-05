/* ══════════════════════════════════════════════════════
   COSY AIRCONDITIONERS — script.js (Multi-Page)
   Compare list persists via localStorage across pages.
   ══════════════════════════════════════════════════════ */

const COMPARE_KEY = 'cosy_compare';

/* ─── HERO SLIDER ─── */
let slideIndex = 0;
let slideInterval;

function initSlider() {
  const container = document.getElementById('sliderContainer');
  if (!container) return; // Only run on pages with slider
  
  showSlide(slideIndex);
  startSlideTimer();
}

function startSlideTimer() {
  slideInterval = setInterval(() => {
    moveSlide(1);
  }, 5000); // 5 seconds
}

function resetSlideTimer() {
  clearInterval(slideInterval);
  startSlideTimer();
}

function moveSlide(n) {
  showSlide(slideIndex += n);
  resetSlideTimer();
}

function currentSlide(n) {
  showSlide(slideIndex = n);
  resetSlideTimer();
}

function showSlide(n) {
  const container = document.getElementById('sliderContainer');
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slider-dots .dot');
  
  if (!container || slides.length === 0) return;

  if (n >= slides.length) slideIndex = 0;
  if (n < 0) slideIndex = slides.length - 1;

  container.style.transform = `translateX(-${slideIndex * 100}%)`;

  dots.forEach(dot => dot.classList.remove('active'));
  if(dots[slideIndex]) dots[slideIndex].classList.add('active');
}

/* ─── HELPERS ─── */
function getCompare() {
  try { return JSON.parse(localStorage.getItem(COMPARE_KEY)) || []; }
  catch(e) { return []; }
}
function saveCompare(list) {
  localStorage.setItem(COMPARE_KEY, JSON.stringify(list));
}

/* ─── NAV: show count badge ─── */
function updateNavCount() {
  const count = getCompare().length;
  const badge = document.getElementById('navCount');
  if (!badge) return;
  if (count > 0) {
    badge.textContent = count;
    badge.classList.add('visible');
  } else {
    badge.textContent = '';
    badge.classList.remove('visible');
  }
}

/* ─── MOBILE MENU ─── */
function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

/* ─── PRODUCTS PAGE: FILTER ─── */
function filterBrand(brand, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.querySelectorAll('.product-card').forEach(card => {
    const show = brand === 'all' || card.dataset.brand === brand;
    card.style.display = show ? '' : 'none';
  });
}

/* ─── PRODUCTS PAGE: read ?brand= param and auto-filter ─── */
function applyBrandParam() {
  const params = new URLSearchParams(window.location.search);
  const brand  = params.get('brand');
  if (!brand) {
    // activate "All" button
    const allBtn = document.querySelector('.filter-btn[data-brand="all"]');
    if (allBtn) { allBtn.classList.add('active'); filterBrand('all', null); }
    return;
  }
  const btn = document.querySelector(`.filter-btn[data-brand="${brand}"]`);
  filterBrand(brand, btn);
}

/* ─── PRODUCTS PAGE: add to compare ─── */
function addToCompare(name, brand, capacity, stars, type, price, features) {
  let list = getCompare();
  if (list.length >= 4) { showToast('⚠️ Max 4 products can be compared at once.'); return; }
  if (list.find(p => p.name === name)) { showToast('✔ Already in your compare list.'); return; }
  list.push({ name, brand, capacity, stars, type, price, features });
  saveCompare(list);
  updateNavCount();
  showToast(`✔ "${name}" added to Compare`);
}

/* ─── COMPARE PAGE: render table ─── */
function renderComparePage() {
  const list = getCompare();
  const emptyState  = document.getElementById('emptyState');
  const compareWrap = document.getElementById('compareWrap');
  if (!emptyState) return; // not on compare page

  if (list.length === 0) {
    emptyState.style.display = '';
    compareWrap.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  compareWrap.style.display = '';

  document.getElementById('compareCountText').textContent = list.length;

  const rows = [
    { label: 'Brand',        key: 'brand',    fmt: v => v.charAt(0).toUpperCase() + v.slice(1) },
    { label: 'Capacity',     key: 'capacity' },
    { label: 'Star Rating',  key: 'stars' },
    { label: 'Type',         key: 'type' },
    { label: 'Key Features', key: 'features' },
    { label: 'Price',        key: 'price', cls: 'price' },
  ];

  // Build header row
  const headRow = document.getElementById('compareHeadRow');
  headRow.innerHTML = `<th style="vertical-align:bottom;padding-bottom:4px;"><span style="font-size:13px;font-weight:600;color:var(--text-light);">Specification</span></th>`;
  list.forEach((p, i) => {
    headRow.innerHTML += `
      <th style="padding-right:12px;vertical-align:top;">
        <div class="compare-th-card">
          <div class="cth-brand ${p.brand}">${p.brand.charAt(0).toUpperCase()+p.brand.slice(1)}</div>
          <div class="cth-name">${p.name}</div>
          <div class="cth-remove"><button onclick="removeProduct(${i})">✕ Remove</button></div>
        </div>
      </th>`;
  });

  // Build body rows
  const tbody = document.getElementById('compareBody');
  tbody.innerHTML = '';
  rows.forEach(row => {
    const tr = document.createElement('tr');
    if (row.cls === 'price') tr.classList.add('price-row');
    let html = `<td>${row.label}</td>`;
    list.forEach(p => {
      const val = row.fmt ? row.fmt(p[row.key]) : p[row.key];
      html += `<td><div class="compare-cell ${row.cls||''}">${val}</div></td>`;
    });
    tr.innerHTML = html;
    tbody.appendChild(tr);
  });
}

function removeProduct(index) {
  let list = getCompare();
  list.splice(index, 1);
  saveCompare(list);
  updateNavCount();
  renderComparePage();
  showToast('Product removed from comparison.');
}

function clearAll() {
  saveCompare([]);
  updateNavCount();
  renderComparePage();
  showToast('Comparison list cleared.');
}

/* ─── CONTACT PAGE: form submit ─── */
function submitEnquiry() {
  const fname   = document.getElementById('fname');
  const femail  = document.getElementById('femail');
  const fphone  = document.getElementById('fphone');
  const fmsg    = document.getElementById('fmessage');
  if (!fname || !femail || !fphone || !fmsg) return;
  if (!fname.value.trim() || !femail.value.trim() || !fphone.value.trim() || !fmsg.value.trim()) {
    showToast('⚠️ Please fill in all required fields.');
    return;
  }
  fname.value = ''; femail.value = ''; fphone.value = ''; fmsg.value = '';
  const fsubject = document.getElementById('fsubject');
  if (fsubject) fsubject.selectedIndex = 0;
  showToast('✔ Message sent! We\'ll respond within 24 hours.');
}

/* ─── TOAST ─── */
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3400);
}

/* ─── NAVBAR SCROLL SHADOW ─── */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.style.boxShadow = window.scrollY > 8 ? '0 4px 24px rgba(0,0,0,0.28)' : 'none';
});

/* ─── PRODUCT DETAIL PAGE ─── */
function initProductCards() {
  document.querySelectorAll('.product-card').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      // Ignore clicks on action buttons/links
      if (e.target.closest('.product-actions')) return;

      const brand = card.dataset.brand;
      const name = card.querySelector('h3') ? card.querySelector('h3').textContent : '';
      const summary = card.querySelector('.product-summary') ? card.querySelector('.product-summary').innerHTML : '';
      const specs = card.querySelector('.product-specs') ? card.querySelector('.product-specs').innerHTML : '';
      const price = card.querySelector('.product-price') ? card.querySelector('.product-price').innerHTML : '';
      
      let docBtn = '';
      if(card.querySelector('.btn-doc')) docBtn = card.querySelector('.btn-doc').outerHTML;
      
      let compareBtn = '';
      if(card.querySelector('.btn-compare-add')) compareBtn = card.querySelector('.btn-compare-add').outerHTML;
      
      let imgClass = '';
      let bgStyle = '';
      if(card.querySelector('.product-img')) {
          imgClass = card.querySelector('.product-img').className;
          bgStyle = card.querySelector('.product-img').style.backgroundImage;
      }
      
      let badgeHTML = '';
      if(card.querySelector('.product-badge')) badgeHTML = card.querySelector('.product-badge').outerHTML;

      const productData = { brand, name, summary, specs, price, docBtn, compareBtn, imgClass, bgStyle, badgeHTML };
      localStorage.setItem('cosy_selected_product', JSON.stringify(productData));
      window.location.href = 'product.html';
    });
  });
}

function renderProductPage() {
  const container = document.getElementById('productDetailWrap');
  if (!container) return; // not on product.html

  const dataStr = localStorage.getItem('cosy_selected_product');
  if (!dataStr) {
    container.innerHTML = '<div style="text-align:center;padding:100px;"><h2>No product selected</h2><a href="products.html" class="btn-primary" style="display:inline-block;margin-top:20px;">Back to Products</a></div>';
    return;
  }
  
  const p = JSON.parse(dataStr);

  const pdName = document.getElementById('pdName');
  if(pdName) pdName.textContent = p.name;
  
  const pdImgBox = document.getElementById('pdImgBox');
  if(pdImgBox) {
    pdImgBox.className = p.imgClass + ' product-detail-img';
    if(p.bgStyle) {
      pdImgBox.style.backgroundImage = p.bgStyle;
      pdImgBox.style.backgroundSize = 'cover';
      pdImgBox.style.backgroundPosition = 'center';
      pdImgBox.style.color = 'transparent';
    }
    pdImgBox.innerHTML = '<span class="detail-icon">❄</span>' + p.badgeHTML;
  }
  
  const pdSummary = document.getElementById('pdSummary');
  if(pdSummary) pdSummary.innerHTML = p.summary;
  
  const pdSpecs = document.getElementById('pdSpecs');
  if(pdSpecs) {
    pdSpecs.innerHTML = p.specs;
    pdSpecs.className = 'product-specs detail-specs';
  }
  
  const pdPrice = document.getElementById('pdPrice');
  if(pdPrice) pdPrice.innerHTML = p.price;
  
  const pdActions = document.getElementById('pdActions');
  if(pdActions) pdActions.innerHTML = p.docBtn + p.compareBtn;
}

/* ─── INIT ─── */
document.addEventListener('DOMContentLoaded', () => {
  updateNavCount();
  applyBrandParam();      // products.html only — safe to call on all pages
  renderComparePage();    // compare.html only — safe to call on all pages
  initProductCards();
  renderProductPage();
  initSlider();           // index.html only — safe to call on all pages
});


