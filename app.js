// Sample product data
const products = [
  {id: 'p1', title: 'Áo Thun Basic', category: 'ao', price: 150000, img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200&auto=format&fit=crop', desc: 'Áo thun cotton mềm, thoáng mát.'},
  {id: 'p2', title: 'Quần Jean Nam', category: 'quan', price: 420000, img: 'https://images.unsplash.com/photo-1520975917369-2b6a19f4ad3a?q=80&w=1200&auto=format&fit=crop', desc: 'Quần jean rách nhẹ phong cách.'},
  {id: 'p3', title: 'Túi Vải Thời Thượng', category: 'phukien', price: 220000, img: 'https://images.unsplash.com/photo-1600180758890-27a7d0a9f9e3?q=80&w=1200&auto=format&fit=crop', desc: 'Túi canvas bền, nhiều ngăn.'},
  {id: 'p4', title: 'Áo Khoác Bomber', category: 'ao', price: 650000, img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=1200&auto=format&fit=crop', desc: 'Áo khoác ấm áp, form chuẩn.'},
  {id: 'p5', title: 'Nón Lưỡi Trai', category: 'phukien', price: 120000, img: 'https://images.unsplash.com/photo-1503342217505-b0a15b2b6b73?q=80&w=1200&auto=format&fit=crop', desc: 'Nón thời trang, freesize.'},
  {id: 'p6', title: 'Áo Hoodie Xịn', category: 'ao', price: 380000, img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200&auto=format&fit=crop', desc: 'Hoodie dày dặn, ấm áp.'}
]

// helpers
const formatVND = n => n.toLocaleString('vi-VN') + '₫'
const $ = sel => document.querySelector(sel)

// DOM refs
const productsEl = $('#products')
const searchInput = $('#searchInput')
const categorySelect = $('#categorySelect')
const sortSelect = $('#sortSelect')
const cartBtn = $('#cartBtn')
const cartCount = $('#cartCount')
const cartDrawer = $('#cartDrawer')
const cartItemsEl = $('#cartItems')
const cartTotalEl = $('#cartTotal')
const closeCart = $('#closeCart')
const clearCartBtn = $('#clearCart')
const checkoutBtn = $('#checkoutBtn')
const viewProductsBtn = $('#viewProductsBtn')

// modal refs
const modal = $('#productModal')
const modalImg = $('#modalImg')
const modalTitle = $('#modalTitle')
const modalPrice = $('#modalPrice')
const modalDesc = $('#modalDesc')
const modalQty = $('#modalQty')
const modalAdd = $('#modalAdd')
const closeModal = $('#closeModal')

let cart = JSON.parse(localStorage.getItem('tk_cart') || '[]')

// render functions
function renderProducts(list){
  productsEl.innerHTML = ''
  if(list.length === 0){
    productsEl.innerHTML = '<p class="small">Không có sản phẩm phù hợp.</p>'
    return
  }
  list.forEach(p => {
    const card = document.createElement('article')
    card.className = 'card product-card'
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <div class="card-body">
        <div>
          <h4>${p.title}</h4>
          <div class="small">${p.category.toUpperCase()}</div>
        </div>
        <div>
          <div class="price">${formatVND(p.price)}</div>
          <div class="card-actions">
            <button class="btn view" data-id="${p.id}">Xem</button>
            <button class="btn outline add" data-id="${p.id}">Mua</button>
          </div>
        </div>
      </div>
    `
    productsEl.appendChild(card)
  })
  // trigger reveal check after inserting
  revealOnScroll()
}

// filter / sort / search
function getFiltered(){
  const q = searchInput.value.trim().toLowerCase()
  const cat = categorySelect.value
  const sort = sortSelect.value
  let list = products.filter(p => {
    const matchQ = (p.title + ' ' + (p.desc||'')).toLowerCase().includes(q)
    const matchCat = cat === 'all' ? true : p.category === cat
    return matchQ && matchCat
  })
  if(sort === 'price-asc') list.sort((a,b)=>a.price-b.price)
  if(sort === 'price-desc') list.sort((a,b)=>b.price-a.price)
  return list
}

function refresh(){
  renderProducts(getFiltered())
  renderCart()
}

// cart ops
function renderCart(){
  cartCount.textContent = cart.reduce((s,i)=>s + i.qty,0)
  cartItemsEl.innerHTML = ''
  if(cart.length === 0){
    cartItemsEl.innerHTML = '<p class="small">Giỏ hàng trống.</p>'
    cartTotalEl.textContent = formatVND(0)
    return
  }
  cart.forEach(item=>{
    const div = document.createElement('div')
    div.className = 'cart-item'
    div.innerHTML = `
      <img src="${item.img}" alt="${item.title}">
      <div class="meta">
        <h5>${item.title}</h5>
        <div class="small">${formatVND(item.price)} x ${item.qty}</div>
      </div>
      <div class="cart-actions-ctrl">
        <button class="btn outline dec" data-id="${item.id}">-</button>
        <button class="btn outline inc" data-id="${item.id}">+</button>
      </div>
    `
    cartItemsEl.appendChild(div)
  })
  const total = cart.reduce((s,i)=>s + i.price * i.qty,0)
  cartTotalEl.textContent = formatVND(total)
  localStorage.setItem('tk_cart', JSON.stringify(cart))
}

// add to cart
function addToCart(product, qty=1){
  const idx = cart.findIndex(c => c.id === product.id)
  if(idx >= 0) cart[idx].qty += qty
  else cart.push({...product, qty})
  renderCart()
  openCart()
}

// cart button open/close
function openCart(){ cartDrawer.classList.add('open'); cartDrawer.setAttribute('aria-hidden','false') }
function closeCartDrawer(){ cartDrawer.classList.remove('open'); cartDrawer.setAttribute('aria-hidden','true') }

// init events
document.addEventListener('click', e => {
  if(e.target.matches('.add')) {
    const id = e.target.dataset.id
    const p = products.find(x=>x.id===id)
    addToCart(p,1)
  }
  if(e.target.matches('.view')){
    const id = e.target.dataset.id
    const p = products.find(x=>x.id===id)
    openModal(p)
  }
  if(e.target.matches('#cartBtn')) openCart()
  if(e.target.matches('#closeCart')) closeCartDrawer()
  if(e.target.matches('#clearCart')) {
    cart = []; renderCart()
  }
  if(e.target.matches('.inc')){
    const id = e.target.dataset.id
    const it = cart.find(c=>c.id===id); if(it){ it.qty++; renderCart() }
  }
  if(e.target.matches('.dec')){
    const id = e.target.dataset.id
    const it = cart.find(c=>c.id===id)
    if(it){ it.qty--; if(it.qty<=0) cart = cart.filter(x=>x.id!==id); renderCart() }
  }
  if(e.target.matches('#checkoutBtn')){
    if(cart.length===0){ alert('Giỏ hàng rỗng!'); return }
    alert('Cám ơn bạn đã mua hàng! (Demo) — tổng: ' + cartTotalEl.textContent)
    cart = []; renderCart(); closeCartDrawer()
  }
})

// search / filters
searchInput.addEventListener('input', refresh)
categorySelect.addEventListener('change', refresh)
sortSelect.addEventListener('change', refresh)
viewProductsBtn.addEventListener('click', ()=> window.scrollTo({top: document.querySelector('.controls').offsetTop - 20, behavior:'smooth'}))
cartBtn.addEventListener('click', openCart)
closeCart.addEventListener('click', closeCartDrawer)

// modal functions
function openModal(p){
  modalImg.src = p.img
  modalTitle.textContent = p.title
  modalPrice.textContent = formatVND(p.price)
  modalDesc.textContent = p.desc
  modalQty.value = 1
  modal.dataset.id = p.id
  modal.classList.add('show')
  modal.setAttribute('aria-hidden','false')
}
function closeModalFn(){ modal.classList.remove('show'); modal.setAttribute('aria-hidden','true') }
modalAdd.addEventListener('click', ()=>{
  const id = modal.dataset.id
  const qty = parseInt(modalQty.value || '1', 10)
  const p = products.find(x=>x.id===id)
  addToCart(p, qty)
  closeModalFn()
})
closeModal.addEventListener('click', closeModalFn)
modal.addEventListener('click', e => { if(e.target === modal) closeModalFn() })

// reveal on scroll
function revealOnScroll(){
  document.querySelectorAll('.product-card').forEach(card => {
    const rect = card.getBoundingClientRect()
    if(rect.top < window.innerHeight - 80){
      card.classList.add('show')
    }
  })
}
window.addEventListener('scroll', revealOnScroll)
window.addEventListener('resize', revealOnScroll)

// initial render
document.getElementById('year').textContent = new Date().getFullYear()
refresh()
