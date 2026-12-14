const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem("mp_"+k))??d}catch(e){return d}},set(k,v){localStorage.setItem("mp_"+k,JSON.stringify(v))}};
const money=n=>"৳"+Math.round(n).toLocaleString("en-IN");
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return"h"+h.toString(16)}
const byId=id=>PRODUCTS.find(p=>p.id===id);
let cart=store.get("cart",{}),wish=store.get("wish",[]);
function saveCart(){store.set("cart",cart);updateBadges()}
function cartCount(){return Object.values(cart).reduce((a,b)=>a+b,0)}
function cartTotal(){return Object.entries(cart).reduce((a,[id,q])=>a+(byId(id)?byId(id).price*q:0),0)}
function cartHasRx(){return Object.keys(cart).some(id=>byId(id)&&byId(id).rx)}
function updateBadges(){$$(".cart-count").forEach(e=>e.textContent=cartCount());const r=$("#cart-ribbon");if(r){r.style.display=cartCount()?"flex":"none";$("#ribbon-text").textContent=cartCount()+" item"+(cartCount()>1?"s":"")+" · "+money(cartTotal())+(cartHasRx()?" · Rx item included":"")}}
function toast(msg,ok=true){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";document.body.appendChild(t)}t.textContent=msg;t.className="show "+(ok?"ok":"err");clearTimeout(t._h);t._h=setTimeout(()=>t.className="",3400)}
function addToCart(id,q=1){cart[id]=(cart[id]||0)+q;if(cart[id]<=0)delete cart[id];saveCart();refreshSteppers();if(q>0)toast(byId(id).name+" added to your order")}
function setQty(id,q){if(q<=0)delete cart[id];else cart[id]=q;saveCart();refreshSteppers()}
function toggleWish(id,btn){if(wish.includes(id)){wish=wish.filter(w=>w!==id);toast("Removed from saved items")}else{wish.push(id);toast("Saved for later")}store.set("wish",wish);if(btn)btn.classList.toggle("on",wish.includes(id))}
function stepperHTML(id){const q=cart[id]||0;if(!q)return`<button class="add-btn" onclick="addToCart('${id}')">Add +</button>`;return`<div class="stepper"><button onclick="setQty('${id}',${q-1})" aria-label="Decrease">−</button><span>${q}</span><button onclick="setQty('${id}',${q+1})" aria-label="Increase">+</button></div>`}
function refreshSteppers(){$$("[data-stepper]").forEach(e=>e.innerHTML=stepperHTML(e.dataset.stepper));if(window.onCartChange)onCartChange()}
function cardHTML(p){const off=Math.round((1-p.price/p.old)*100);return`<article class="card">
<a class="card-img" href="product.html?id=${p.id}"><img src="images/${p.img}" alt="${p.name}" loading="lazy">${p.badge?`<span class="badge">${p.badge}</span>`:""}<span class="off">${off}% OFF</span>${p.rx?`<span class="rx-mark">Rx</span>`:""}</a>
<button class="heart ${wish.includes(p.id)?"on":""}" onclick="toggleWish('${p.id}',this)" aria-label="Save for later">♥</button>
<div class="card-body"><span class="cat">${p.cat}</span>
<a class="card-name" href="product.html?id=${p.id}">${p.name}</a>
<div class="generic">${p.generic} · ${p.pack}</div>
<div class="rating">★ ${p.rating} <span>(${p.reviews.toLocaleString()} reviews)</span></div>
<div class="price-row"><div><strong>${money(p.price)}</strong> <s>${money(p.old)}</s><small>${p.unit}</small></div>
<div data-stepper="${p.id}">${stepperHTML(p.id)}</div></div>
${p.rx?`<div class="rx-note">Prescription required — upload at checkout</div>`:""}</div></article>`}
function currentUser(){return store.get("session",null)}
function initChrome(){
 const th=store.get("theme","light");document.documentElement.dataset.theme=th;
 const tb=$("#theme-btn");if(tb){tb.textContent=th==="dark"?"☀":"☾";tb.onclick=()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;store.set("theme",n);tb.textContent=n==="dark"?"☀":"☾"}}
 const u=currentUser(),al=$("#account-link");
 if(al){if(u){al.textContent="Hi, "+u.name.split(" ")[0];al.href="dashboard.html"}else{al.textContent="Sign in";al.href="login.html"}}
 const mb=$("#menu-btn");if(mb)mb.onclick=()=>$("#main-nav").classList.toggle("open");
 const hs=$("#header-search");if(hs)hs.addEventListener("keydown",e=>{if(e.key==="Enter"&&hs.value.trim())location.href="shop.html?q="+encodeURIComponent(hs.value.trim())});
 updateBadges();
 const yr=$("#year");if(yr)yr.textContent=new Date().getFullYear();
}
document.addEventListener("DOMContentLoaded",initChrome);
function requireAuth(next){if(!currentUser()){toast("Please sign in to continue",false);setTimeout(()=>location.href="login.html?next="+encodeURIComponent(next||location.pathname.split("/").pop()),700);return false}return true}
function validEmail(e){return/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
function validPhone(p){return/^01[3-9]\d{8}$/.test(p.replace(/[\s-]/g,""))}
