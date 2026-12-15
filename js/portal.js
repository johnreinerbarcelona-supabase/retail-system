let portal, catalogRows=[], selectedBox;
let customerCart=[], customerFulfillment='Pickup', customerPayMethod='Cash', guestOrdersCache=[];
const portals={Customer:['pos','Online store & direct orders'],Admin:['dashboard','Sales, accounts and approvals'],Supplier:['suppliers','Your products and restock needs'],Staff:['staff','Inventory and cashier sign-in']};
byId('portals').innerHTML=Object.entries(portals).map(([name,[icon,hint]])=>
  `<button onclick="choose('${name}')">${NAV_ICONS[icon]}<span><strong>${name}</strong><small>${hint}</small></span>→</button>`).join('');
if(!demo){
  byId('choices').insertAdjacentHTML('beforeend','<a href="?demo" class="demoLink">Try the local demo →</a>');
}
if(demo){
  const script=document.createElement('script');
  script.src='js/demo.js';
  document.head.append(script);
  byId('connection').textContent='Local demo · Sample data only. Changes stay in this browser.';
}
function home(){
  if(DB.token) rpc({token:DB.token,logout:true}).catch(()=>{});
  location.reload();
}
function demoRows(){return JSON.parse(localStorage.getItem('retail-demo'))||structuredClone(SEED_DATA)}
async function choose(name){
  portal=name;
  if(name==='Customer'){
    try{
      const rows=demo?demoRows():await rpc({catalog:true});
      await showCustomerStore(rows);
    }catch{byId('connection').textContent='Online store unavailable. Please try again later.'}
    return;
  }
  byId('choices').hidden=true;
  byId('signin').hidden=false;
  byId('heading').textContent=name+' sign in';
  if(demo) byId('connection').textContent={Staff:'Demo · staff1 / staff123 or cashier1 / cash123',Supplier:'Demo · supplier1 / supply123',Admin:'Demo · admin / admin123'}[name];
  byId('login-username').focus();
}
async function handleLogin(e){
  e.preventDefault();
  const username=byId('login-username').value.trim(),password=byId('login-password').value;
  const error=byId('login-error');
  const button=e.target.querySelector('button');
  button.disabled=true;
  try{
    if(demo){
      const rows=demoRows();
      const u=rows.users.find(x=>x.status==='active' && x.username.toLowerCase()===username.toLowerCase() && x.password_hash===password);
      if(!u || !({Staff:['Cashier','Staff'],Admin:['Administrator'],Supplier:['Supplier'],Customer:['Customer']}[portal].includes(u.role))) throw Error('Check your portal and credentials.');
      DB.install({rows,uid:u.id});
    }else DB.install(await rpc({username,password,portal}));
    e.target.reset();
    if(portal==='Supplier') showCatalog(DB.rows,State.getUser().supplier_id);
    else if(portal==='Customer') await showCustomerStore(DB.rows);
    else showApp();
  }catch(err){
    error.textContent=err instanceof TypeError?'Cannot connect to the retail database. Please retry.':err.message;
    error.classList.remove('d-none');
  }finally{button.disabled=false}
}
// ==================== CUSTOMER ONLINE STORE ====================
function syncCatalogRows(rows){
  catalogRows=(rows.products||[]).filter(p=>p.status==='active').map(p=>({
    ...p,
    ...(rows.inventory?.find(i=>i.product_id===p.id)||{}),
    sku:p.id
  }));
}
function getGuestOrderNos(){
  try{return JSON.parse(localStorage.getItem('retail-guest-orders')||'[]')}catch{return []}
}
function saveGuestOrderNo(orderNo){
  const list=getGuestOrderNos().filter(n=>n!==orderNo);
  list.unshift(orderNo);
  localStorage.setItem('retail-guest-orders',JSON.stringify(list.slice(0,30)));
}
function getCustomerUser(){
  const u=State.currentUserId ? (demo ? demoRows().users.find(x=>x.id===State.currentUserId) : State.getUser()) : null;
  return u?.role==='Customer' ? u : null;
}
function getCustomerOrdersList(){
  const user=getCustomerUser();
  if(demo){
    const all=demoRows().online_orders||[];
    if(user) return all.filter(o=>o.customer_id===user.id).sort((a,b)=>b.id-a.id);
    const nos=new Set(getGuestOrderNos());
    return all.filter(o=>nos.has(o.order_no)).sort((a,b)=>b.id-a.id);
  }
  if(user) return (DB.get('online_orders')||[]).slice().sort((a,b)=>b.id-a.id);
  return guestOrdersCache.slice().sort((a,b)=>b.id-a.id);
}
async function refreshGuestOrders(){
  if(demo || getCustomerUser()) return;
  const nos=getGuestOrderNos();
  if(!nos.length){guestOrdersCache=[];return;}
  try{
    const res=await rpc({guest_orders:nos});
    guestOrdersCache=res.online_orders||[];
  }catch{}
}
async function showCustomerStore(rows){
  syncCatalogRows(rows);
  if(!demo && !getCustomerUser()) await refreshGuestOrders();
  const user=getCustomerUser();
  const cats=[...new Set(catalogRows.map(p=>p.category))].sort();
  byId('login-screen').classList.add('d-none');
  const catEl=byId('catalog');
  catEl.hidden=false;
  catEl.className='storefront';
  catEl.innerHTML=`
    <header class="store-topbar">
      <div class="store-brand">
        <button class="back" style="margin:0" onclick="home()">← All portals</button>
        <h1>RetailPro Online Store</h1>
        <span class="store-pill">Direct Online Orders</span>
      </div>
      <div class="store-actions">
        <button type="button" class="btn btn-outline btn-sm" onclick="openCustomerOrders()">My Orders <span id="store-orders-badge" class="badge badge-info" style="margin-left:4px">0</span></button>
        ${user
          ? `<span class="store-user-chip">${esc(user.full_name)}</span>
             <button type="button" class="btn btn-outline btn-sm" onclick="customerSignOut()">Sign out</button>`
          : `<button type="button" class="btn btn-primary btn-sm" onclick="openCustomerAuth('signin')">Customer Sign In / Register</button>`}
      </div>
    </header>
    <div class="store-layout">
      <section>
        <div class="catalog-tools">
          <input id="storeSearch" type="search" class="form-control" placeholder="Search products or categories..." aria-label="Search store" oninput="renderCustomerGrid()">
          <select id="storeCategory" class="form-control" aria-label="Filter by category" onchange="renderCustomerGrid()">
            <option value="">All Categories</option>
            ${cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}
          </select>
          <select id="storeAvailability" class="form-control" aria-label="Filter availability" onchange="renderCustomerGrid()">
            <option value="">All Products</option>
            <option value="available">In Stock Only</option>
          </select>
        </div>
        <div id="storeGrid" class="store-grid"></div>
      </section>
      <aside class="store-cart-panel">
        <div class="store-cart-head">
          <h2>Direct Online Order</h2>
          <button type="button" class="btn btn-sm btn-outline" onclick="clearCustomerCart()">Clear</button>
        </div>
        <div id="storeCartItems" class="store-cart-items"></div>
        <div class="store-summary">
          <div class="store-summary-row"><span>Items</span><span id="storeCartCount">0</span></div>
          <div class="store-summary-row total"><span>Order Total</span><span id="storeCartTotal">PHP 0.00</span></div>
        </div>
        <form class="store-checkout-form" onsubmit="submitOnlineOrder(event)">
          <div class="form-group">
            <label class="form-label" for="order-name">Customer Name</label>
            <input id="order-name" class="form-control" required maxlength="120" placeholder="Enter your full name" value="${esc(user?.full_name||'')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="order-phone">Contact Phone</label>
            <input id="order-phone" class="form-control" required maxlength="40" placeholder="e.g. 0917-555-0199" value="${esc(user?.phone||'')}">
          </div>
          <div class="form-group">
            <label class="form-label">Order Type</label>
            <div class="store-seg">
              <button type="button" class="store-seg-btn ${customerFulfillment==='Pickup'?'active':''}" data-fulfill="Pickup" onclick="setStoreFulfillment('Pickup')">Store Pickup</button>
              <button type="button" class="store-seg-btn ${customerFulfillment==='Delivery'?'active':''}" data-fulfill="Delivery" onclick="setStoreFulfillment('Delivery')">Delivery</button>
            </div>
          </div>
          <div class="form-group ${customerFulfillment==='Delivery'?'':'d-none'}" id="order-address-group">
            <label class="form-label" for="order-address">Delivery Address</label>
            <input id="order-address" class="form-control" maxlength="300" placeholder="House/Unit, Street, Barangay, City">
          </div>
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <div class="store-seg three">
              <button type="button" class="store-seg-btn ${customerPayMethod==='Cash'?'active':''}" data-pay="Cash" onclick="setStorePayMethod('Cash')">Cash</button>
              <button type="button" class="store-seg-btn ${customerPayMethod==='GCash'?'active':''}" data-pay="GCash" onclick="setStorePayMethod('GCash')">GCash</button>
              <button type="button" class="store-seg-btn ${customerPayMethod==='Card'?'active':''}" data-pay="Card" onclick="setStorePayMethod('Card')">Card</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="order-notes">Order Notes (Optional)</label>
            <input id="order-notes" class="form-control" maxlength="300" placeholder="Pickup time or delivery instructions">
          </div>
          <div id="orderError" class="store-error d-none" role="alert"></div>
          <button type="submit" id="placeOrderBtn" class="btn btn-success btn-block btn-lg">Place Online Order</button>
        </form>
      </aside>
    </div>

    <dialog id="customerAuthDialog" class="store-dialog">
      <div class="store-dialog-head">
        <h2 id="custAuthTitle">Customer Account</h2>
        <button type="button" class="store-dialog-close" onclick="byId('customerAuthDialog').close()" aria-label="Close">&times;</button>
      </div>
      <div class="store-tabs">
        <button type="button" class="store-tab active" data-auth-tab="signin" onclick="switchCustomerAuthTab('signin')">Sign In</button>
        <button type="button" class="store-tab" data-auth-tab="register" onclick="switchCustomerAuthTab('register')">Create Account</button>
      </div>
      <form id="custSignInForm" onsubmit="submitCustomerSignIn(event)">
        <div class="form-group"><label class="form-label" for="cust-login-user">Username</label><input id="cust-login-user" class="form-control" required autocomplete="username"></div>
        <div class="form-group"><label class="form-label" for="cust-login-pass">Password</label><input id="cust-login-pass" type="password" class="form-control" required autocomplete="current-password"></div>
        ${demo?'<p style="font-size:12px;color:#475569;margin-bottom:10px">Demo customer: <code>customer1</code> / <code>cust123</code> <button type="button" class="btn btn-sm btn-outline" style="margin-left:6px" onclick="fillDemoCustomer()">Fill demo</button></p>':''}
        <div id="custSignInErr" class="store-error d-none"></div>
        <button type="submit" class="btn btn-primary btn-block">Sign In to Store</button>
      </form>
      <form id="custRegForm" class="d-none" onsubmit="submitCustomerRegister(event)">
        <div class="form-group"><label class="form-label" for="cust-reg-name">Full Name</label><input id="cust-reg-name" class="form-control" required maxlength="120"></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label" for="cust-reg-user">Username</label><input id="cust-reg-user" class="form-control" required minlength="3" maxlength="50"></div>
          <div class="form-group"><label class="form-label" for="cust-reg-phone">Phone</label><input id="cust-reg-phone" class="form-control" required maxlength="40"></div>
        </div>
        <div class="form-group"><label class="form-label" for="cust-reg-email">Email</label><input id="cust-reg-email" type="email" class="form-control" required></div>
        <div class="form-group"><label class="form-label" for="cust-reg-pass">Password (min 8 chars)</label><input id="cust-reg-pass" type="password" class="form-control" required minlength="8" maxlength="72"></div>
        <div id="custRegErr" class="store-error d-none"></div>
        <button type="submit" class="btn btn-success btn-block">Create Customer Account</button>
      </form>
    </dialog>

    <dialog id="customerOrdersDialog" class="store-dialog">
      <div class="store-dialog-head">
        <h2>My Online Orders</h2>
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="btn btn-sm btn-outline" onclick="openCustomerOrders(true)">Refresh</button>
          <button type="button" class="store-dialog-close" onclick="byId('customerOrdersDialog').close()" aria-label="Close">&times;</button>
        </div>
      </div>
      <div id="customerOrdersList" style="max-height:65vh;overflow-y:auto"></div>
    </dialog>

    <dialog id="orderReceiptDialog" class="store-dialog">
      <div class="store-dialog-head no-print">
        <h2>Online Order Confirmation</h2>
        <button type="button" class="store-dialog-close" onclick="byId('orderReceiptDialog').close()" aria-label="Close">&times;</button>
      </div>
      <div id="orderReceiptBody"></div>
      <div class="no-print" style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap">
        <button type="button" class="btn btn-outline" onclick="byId('orderReceiptDialog').close();openCustomerOrders()">My Orders</button>
        <button type="button" class="btn btn-outline" onclick="window.print()">Print Slip</button>
        <button type="button" class="btn btn-primary" onclick="byId('orderReceiptDialog').close()">Continue Shopping</button>
      </div>
    </dialog>
  `;
  renderCustomerGrid();
  renderCustomerCart();
  updateCustomerOrdersBadge();
}
function renderCustomerGrid(){
  const term=(byId('storeSearch')?.value||'').toLowerCase().trim();
  const cat=byId('storeCategory')?.value||'';
  const avail=byId('storeAvailability')?.value||'';
  const visible=catalogRows.filter(p=>{
    const matchQ=!term||(p.product_name+' '+p.category).toLowerCase().includes(term);
    const matchC=!cat||p.category===cat;
    const matchA=!avail||(p.quantity_in_stock||0)>0;
    return matchQ&&matchC&&matchA;
  });
  const grid=byId('storeGrid');
  if(!grid)return;
  grid.innerHTML=visible.map(p=>{
    const stock=Number(p.quantity_in_stock||0);
    const inCart=customerCart.find(c=>c.product_id===p.sku);
    const initials=(p.product_name||'P').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
    return `<article class="store-card ${stock<=0?'sold-out':''}">
      ${p.image_url?`<img loading="lazy" class="pos-prod-img" src="${esc(p.image_url)}" alt="${esc(p.product_name)}">`:`<div class="store-card-placeholder">${esc(initials)}</div>`}
      <span class="store-card-cat">${esc(p.category)}</span>
      <h3 class="store-card-title">${esc(p.product_name)}</h3>
      <div class="store-card-meta">
        <span class="store-card-price">${money(p.unit_price)}</span>
        <span class="store-stock-tag ${stock<=0?'out':''}">${stock>0?`${stock} left`:'Sold out'}</span>
      </div>
      <div class="store-card-actions">
        ${stock<=0
          ? `<button type="button" class="btn btn-outline btn-sm btn-block" disabled>Out of Stock</button>`
          : inCart
            ? `<div class="store-qty-stepper">
                <button type="button" onclick="storeUpdateQty(${p.sku},-1)" aria-label="Decrease quantity">-</button>
                <span>${inCart.quantity} in cart</span>
                <button type="button" onclick="storeUpdateQty(${p.sku},1)" aria-label="Increase quantity">+</button>
               </div>`
            : `<button type="button" class="btn btn-primary btn-sm btn-block" onclick="storeAddToCart(${p.sku})">+ Add to Order</button>`}
      </div>
    </article>`;
  }).join('')||'<p style="color:#64748b">No matching products found.</p>';
}
function storeAddToCart(productId){
  const prod=catalogRows.find(p=>p.sku===productId);
  const stock=Number(prod?.quantity_in_stock||0);
  if(!prod||stock<=0)return toast('Product is currently out of stock.','error');
  const existing=customerCart.find(c=>c.product_id===productId);
  if(existing){
    if(existing.quantity+1>stock)return toast(`Only ${stock} units available.`,'warning');
    existing.quantity+=1;
  }else{
    customerCart.push({product_id:prod.sku,product_name:prod.product_name,unit_price:Number(prod.unit_price),quantity:1});
  }
  renderCustomerGrid();
  renderCustomerCart();
}
function storeUpdateQty(productId,delta){
  const item=customerCart.find(c=>c.product_id===productId);
  if(!item)return;
  const prod=catalogRows.find(p=>p.sku===productId);
  const stock=Number(prod?.quantity_in_stock||0);
  const next=item.quantity+delta;
  if(next<=0) customerCart=customerCart.filter(c=>c.product_id!==productId);
  else if(next>stock) return toast(`Only ${stock} units available.`,'warning');
  else item.quantity=next;
  renderCustomerGrid();
  renderCustomerCart();
}
function clearCustomerCart(){
  customerCart=[];
  renderCustomerGrid();
  renderCustomerCart();
}
function renderCustomerCart(){
  const box=byId('storeCartItems');
  if(!box)return;
  if(!customerCart.length){
    box.innerHTML='<div class="store-cart-empty">Your order cart is empty. Select products on the left to start a direct online order.</div>';
    byId('storeCartCount').textContent='0';
    byId('storeCartTotal').textContent=money(0);
    return;
  }
  let count=0,total=0;
  box.innerHTML=customerCart.map(c=>{
    count+=c.quantity;
    const sub=c.quantity*c.unit_price;
    total+=sub;
    return `<div class="store-cart-row">
      <div class="store-cart-row-info">
        <strong>${esc(c.product_name)}</strong>
        <small>${money(c.unit_price)} each</small>
      </div>
      <div class="store-cart-ctrl">
        <button type="button" onclick="storeUpdateQty(${c.product_id},-1)">-</button>
        <span><strong>${c.quantity}</strong></span>
        <button type="button" onclick="storeUpdateQty(${c.product_id},1)">+</button>
      </div>
      <div class="store-cart-sub">${money(sub)}</div>
    </div>`;
  }).join('');
  byId('storeCartCount').textContent=String(count);
  byId('storeCartTotal').textContent=money(total);
}
function setStoreFulfillment(type){
  customerFulfillment=type;
  document.querySelectorAll('[data-fulfill]').forEach(b=>b.classList.toggle('active',b.dataset.fulfill===type));
  const grp=byId('order-address-group');
  if(grp) grp.classList.toggle('d-none',type!=='Delivery');
}
function setStorePayMethod(method){
  customerPayMethod=method;
  document.querySelectorAll('[data-pay]').forEach(b=>b.classList.toggle('active',b.dataset.pay===method));
}
async function submitOnlineOrder(e){
  e.preventDefault();
  const errEl=byId('orderError');
  errEl.classList.add('d-none');
  if(!customerCart.length){
    errEl.textContent='Add at least one product to your order before placing it.';
    errEl.classList.remove('d-none');
    return;
  }
  const customer_name=byId('order-name').value.trim();
  const customer_phone=byId('order-phone').value.trim();
  const delivery_address=byId('order-address').value.trim();
  const notes=byId('order-notes').value.trim();
  if(customer_name.length<2||customer_phone.length<5){
    errEl.textContent='Please enter your name and valid contact phone.';
    errEl.classList.remove('d-none');
    return;
  }
  if(customerFulfillment==='Delivery'&&delivery_address.length<5){
    errEl.textContent='Please enter your delivery address.';
    errEl.classList.remove('d-none');
    return;
  }
  const btn=byId('placeOrderBtn');
  btn.disabled=true;
  try{
    let createdOrder;
    if(demo){
      const rows=demoRows();
      rows.online_orders=rows.online_orders||[];
      rows.audit_logs=rows.audit_logs||[];
      const items=[];
      let total=0;
      for(const c of customerCart){
        const prod=rows.products.find(p=>p.id===c.product_id&&p.status==='active');
        const inv=rows.inventory.find(i=>i.product_id===c.product_id);
        if(!prod||!inv||inv.quantity_in_stock<c.quantity){
          throw Error(`Insufficient stock for ${c.product_name}.`);
        }
        inv.quantity_in_stock-=c.quantity;
        inv.last_updated=new Date().toISOString();
        const sub=Number((Number(prod.unit_price)*c.quantity).toFixed(2));
        total+=sub;
        items.push({product_id:prod.id,product_name:prod.product_name,unit_price:Number(prod.unit_price),quantity:c.quantity,subtotal:sub});
      }
      const nextId=Math.max(0,...rows.online_orders.map(o=>o.id))+1;
      const nowIso=new Date().toISOString();
      const dStr=nowIso.slice(2,10).replace(/-/g,'');
      const user=getCustomerUser();
      createdOrder={
        id:nextId,
        order_no:`ONL-${dStr}-${String(nextId).padStart(4,'0')}`,
        customer_id:user?user.id:null,
        customer_name,
        customer_phone,
        fulfillment_type:customerFulfillment,
        delivery_address:customerFulfillment==='Delivery'?delivery_address:'',
        payment_method:customerPayMethod,
        notes,
        items,
        total_amount:Number(total.toFixed(2)),
        status:'pending',
        sale_id:null,
        processed_by:null,
        created_at:nowIso,
        updated_at:nowIso
      };
      rows.online_orders.unshift(createdOrder);
      rows.audit_logs.unshift({
        id:Math.max(0,...rows.audit_logs.map(a=>a.id))+1,
        actor_id:user?user.id:null,
        actor_name:customer_name,
        action:'ONLINE_ORDER_PLACED',
        entity_type:'online_order',
        entity_id:String(nextId),
        details:`Placed ${createdOrder.order_no} (${customerFulfillment}, ${money(createdOrder.total_amount)})`,
        created_at:nowIso
      });
      localStorage.setItem('retail-demo',JSON.stringify(rows));
      if(user){DB.rows=rows;DB.original=structuredClone(rows);}
      syncCatalogRows(rows);
    }else{
      const res=await rpc({
        token:DB.token||undefined,
        online_order:{
          customer_name,
          customer_phone,
          fulfillment_type:customerFulfillment,
          delivery_address,
          payment_method:customerPayMethod,
          notes,
          items:customerCart.map(c=>({product_id:c.product_id,quantity:c.quantity}))
        }
      });
      createdOrder=res.order;
      if(res.version) DB.version=res.version;
      syncCatalogRows({products:res.products||[],inventory:[]});
      if(getCustomerUser()){
        DB.rows.online_orders=[createdOrder,...(DB.rows.online_orders||[])];
      }else{
        guestOrdersCache=[createdOrder,...guestOrdersCache];
      }
    }
    if(!getCustomerUser()) saveGuestOrderNo(createdOrder.order_no);
    customerCart=[];
    if(byId('order-notes')) byId('order-notes').value='';
    renderCustomerGrid();
    renderCustomerCart();
    updateCustomerOrdersBadge();
    showOnlineOrderSlip(createdOrder);
    toast(`Online order ${createdOrder.order_no} placed!`);
  }catch(err){
    const msg=err instanceof TypeError?'Cannot connect to the store database. Please retry.':err.message;
    errEl.textContent=msg==='Sign in again.'&&!DB.token?'Online ordering requires updating supabase/schema.sql in Supabase (or switch to Local Demo mode).':msg;
    errEl.classList.remove('d-none');
  }finally{btn.disabled=false}
}
function orderStatusBadge(status){
  const map={pending:'badge-warning',preparing:'badge-info',ready:'badge-info',completed:'badge-success',cancelled:'badge-danger'};
  return `<span class="badge ${map[status]||'badge-gray'}">${esc((status||'pending').toUpperCase())}</span>`;
}
function showOnlineOrderSlip(o){
  byId('orderReceiptBody').innerHTML=`
    <div class="order-slip">
      <div style="text-align:center;margin-bottom:10px">
        <strong style="font-size:1.05rem">RETAILPRO ONLINE ORDER</strong><br>
        <span>${esc(o.order_no)}</span> &bull; ${orderStatusBadge(o.status)}
      </div>
      <div style="border-top:1px dashed #94a3b8;margin:8px 0"></div>
      <div><strong>Customer:</strong> ${esc(o.customer_name)} (${esc(o.customer_phone)})</div>
      <div><strong>Type:</strong> ${esc(o.fulfillment_type)}${o.delivery_address?` — ${esc(o.delivery_address)}`:''}</div>
      <div><strong>Payment:</strong> ${esc(o.payment_method)}</div>
      <div><strong>Date:</strong> ${formatDate(o.created_at)}</div>
      ${o.notes?`<div><strong>Notes:</strong> ${esc(o.notes)}</div>`:''}
      <div style="border-top:1px dashed #94a3b8;margin:8px 0"></div>
      ${(o.items||[]).map(i=>`<div style="display:flex;justify-content:space-between;margin:4px 0">
        <span>${i.quantity}x ${esc(i.product_name)}</span>
        <span>${money(i.subtotal)}</span>
      </div>`).join('')}
      <div style="border-top:1px dashed #94a3b8;margin:8px 0"></div>
      <div style="display:flex;justify-content:space-between;font-weight:700;font-size:1rem">
        <span>TOTAL</span><span>${money(o.total_amount)}</span>
      </div>
    </div>
  `;
  byId('orderReceiptDialog').showModal();
}
function updateCustomerOrdersBadge(){
  const orders=getCustomerOrdersList();
  const active=orders.filter(o=>['pending','preparing','ready'].includes(o.status)).length;
  const badge=byId('store-orders-badge');
  if(badge) badge.textContent=String(active||orders.length);
}
async function openCustomerOrders(refresh=false){
  if(refresh && !demo){
    if(getCustomerUser() && DB.token){
      try{
        const next=await rpc({token:DB.token,poll:0});
        if(next.rows){DB.install(next);syncCatalogRows(DB.rows);}
      }catch{}
    }else{
      await refreshGuestOrders();
    }
    renderCustomerGrid();
  }
  updateCustomerOrdersBadge();
  const orders=getCustomerOrdersList();
  byId('customerOrdersList').innerHTML=orders.length
    ? orders.map(o=>`<div class="order-card">
        <div class="order-card-head">
          <div><strong>${esc(o.order_no)}</strong> <small style="color:#64748b">&bull; ${formatDate(o.created_at)}</small></div>
          ${orderStatusBadge(o.status)}
        </div>
        <div style="font-size:.82rem;color:#475569">
          ${esc(o.fulfillment_type)}${o.delivery_address?` &bull; ${esc(o.delivery_address)}`:''} &bull; Pay via ${esc(o.payment_method)}
        </div>
        <ul class="order-items-list">
          ${(o.items||[]).map(i=>`<li>${i.quantity}x ${esc(i.product_name)} — ${money(i.subtotal)}</li>`).join('')}
        </ul>
        <div class="order-card-foot">
          <strong>Total: ${money(o.total_amount)}</strong>
          <button type="button" class="btn btn-sm btn-outline" onclick='showOnlineOrderSlipByNo(${JSON.stringify(o.order_no)})'>View / Print Slip</button>
        </div>
      </div>`).join('')
    : '<p style="color:#64748b;text-align:center;padding:24px 0">No online orders placed yet.</p>';
  if(!byId('customerOrdersDialog').open) byId('customerOrdersDialog').showModal();
}
function showOnlineOrderSlipByNo(orderNo){
  const order=getCustomerOrdersList().find(o=>o.order_no===orderNo);
  if(order) showOnlineOrderSlip(order);
}
function openCustomerAuth(tab='signin'){
  switchCustomerAuthTab(tab);
  byId('custSignInErr').classList.add('d-none');
  byId('custRegErr').classList.add('d-none');
  byId('customerAuthDialog').showModal();
}
function switchCustomerAuthTab(tab){
  document.querySelectorAll('[data-auth-tab]').forEach(b=>b.classList.toggle('active',b.dataset.authTab===tab));
  byId('custSignInForm').classList.toggle('d-none',tab!=='signin');
  byId('custRegForm').classList.toggle('d-none',tab!=='register');
}
function fillDemoCustomer(){
  byId('cust-login-user').value='customer1';
  byId('cust-login-pass').value='cust123';
}
async function submitCustomerSignIn(e){
  e.preventDefault();
  const username=byId('cust-login-user').value.trim();
  const password=byId('cust-login-pass').value;
  const errEl=byId('custSignInErr');
  errEl.classList.add('d-none');
  const btn=e.target.querySelector('button[type="submit"]');
  btn.disabled=true;
  try{
    if(demo){
      const rows=demoRows();
      const u=rows.users.find(x=>x.status==='active'&&x.role==='Customer'&&x.username.toLowerCase()===username.toLowerCase()&&x.password_hash===password);
      if(!u) throw Error('Invalid customer username or password.');
      DB.install({rows,uid:u.id});
    }else{
      DB.install(await rpc({username,password,portal:'Customer'}));
    }
    byId('customerAuthDialog').close();
    await showCustomerStore(DB.rows);
    toast('Signed in to your customer account.');
  }catch(err){
    errEl.textContent=err instanceof TypeError?'Cannot connect to database.':err.message;
    errEl.classList.remove('d-none');
  }finally{btn.disabled=false}
}
async function submitCustomerRegister(e){
  e.preventDefault();
  const full_name=byId('cust-reg-name').value.trim();
  const username=byId('cust-reg-user').value.trim();
  const phone=byId('cust-reg-phone').value.trim();
  const email=byId('cust-reg-email').value.trim();
  const password=byId('cust-reg-pass').value;
  const errEl=byId('custRegErr');
  errEl.classList.add('d-none');
  const btn=e.target.querySelector('button[type="submit"]');
  btn.disabled=true;
  try{
    if(demo){
      const rows=demoRows();
      if(rows.users.some(u=>u.username.toLowerCase()===username.toLowerCase()||u.email.toLowerCase()===email.toLowerCase())){
        throw Error('Username or email is already registered.');
      }
      const newUser={
        id:Math.max(0,...rows.users.map(u=>u.id))+1,
        username,password_hash:password,full_name,email,phone,role:'Customer',status:'active',created_at:new Date().toISOString()
      };
      rows.users.push(newUser);
      localStorage.setItem('retail-demo',JSON.stringify(rows));
      DB.install({rows,uid:newUser.id});
    }else{
      DB.install(await rpc({register_customer:{full_name,username,phone,email,password}}));
    }
    byId('customerAuthDialog').close();
    await showCustomerStore(DB.rows);
    toast('Customer account created!');
  }catch(err){
    errEl.textContent=err instanceof TypeError?'Cannot connect to database.':err.message;
    errEl.classList.remove('d-none');
  }finally{btn.disabled=false}
}
async function customerSignOut(){
  if(DB.token) rpc({token:DB.token,logout:true}).catch(()=>{});
  DB.token=null;
  State.currentUserId=null;
  const rows=demo?demoRows():await rpc({catalog:true});
  await showCustomerStore(rows);
  toast('Signed out of customer account.');
}
// ==================== END CUSTOMER ONLINE STORE ====================

function showCatalog(rows,supplier){
  if(!supplier && portal==='Customer'){
    showCustomerStore(rows);
    return;
  }
  const company=rows.suppliers?.find(s=>s.id===supplier);
  catalogRows=rows.products.filter(p=>p.status==='active' && (portal==='Customer'||p.supplier_id===supplier)).map(p=>({...p,...rows.inventory.find(i=>i.product_id===p.id),sku:p.id}));
  byId('login-screen').classList.add('d-none');
  byId('catalog').hidden=false;
  byId('catalog').innerHTML=`<button class="back" onclick="home()">← ${supplier?'Sign out':'All portals'}</button>
    <h1>${supplier?esc(company?.supplier_name||'Supplier catalog'):'Store catalog'}</h1>
    ${supplier?'<p id="supplyCount"></p><p>Offer units for low-stock products. An administrator confirms receipt before stock changes.</p>':''}
    <div class="catalog-tools"><input id="findItem" type="search" class="form-control" placeholder="Search products or categories" aria-label="Search catalog" oninput="filterCatalog()">
    <select class="form-control" id="catalogFilter" aria-label="Filter availability" onchange="filterCatalog()">
    <option value="">All products</option>${supplier?'<option value="low">Low stock</option><option value="pending">Awaiting receipt</option>':'<option value="available">In stock</option>'}</select></div>
    <div role="status" id="offerResult"></div><section id="results"></section>
    <dialog id="offerDialog"><form onsubmit="submitOffer(event)">
    <button type="button" class="back" onclick="byId('offerDialog').close()">← Catalog</button>
    <h2 id="offerName"></h2><p id="offerStock"></p>
    <label>Units to supply<input class="form-control" required type="number" id="offerQty" min="1" max="100000" step="1"></label>
    <label>Delivery reference or ETA (optional)<input class="form-control" id="offerNote" maxlength="180"></label>
    <p id="offerError" role="alert"></p><button class="btn btn-primary" id="sendOffer">Submit supply offer</button>
    </form></dialog>`;
  filterCatalog();
}
const low=p=>p.quantity_in_stock<=p.reorder_point;
function offers(p){
  return (DB.rows.approval_requests||[]).filter(r=>r.payload?.product_id===p.sku && (r.requested_by_role==='Supplier'||!demo)).sort((a,b)=>b.id-a.id);
}
function filterCatalog(){
  const term=byId('findItem').value.toLowerCase().trim(),filter=byId('catalogFilter').value;
  const supplier=portal==='Supplier';
  if(supplier)byId('supplyCount').textContent=`${catalogRows.filter(low).length} low-stock alerts · ${catalogRows.filter(p=>offers(p).some(r=>r.status==='pending')).length} awaiting receipt`;
  const visible=catalogRows.filter(p=>(p.product_name+' '+p.category).toLowerCase().includes(term)&&
    (!filter||filter==='available'&&p.quantity_in_stock>0||filter==='low'&&low(p)||filter==='pending'&&offers(p).some(r=>r.status==='pending')));
  if(supplier)visible.sort((a,b)=>Number(low(b))-Number(low(a))||a.quantity_in_stock-b.quantity_in_stock);
  byId('results').innerHTML=visible.map(p=>{
    const history=supplier?offers(p):[];
    const pending=history.some(r=>r.status==='pending');
    return `<article>${p.image_url?`<img loading="lazy" class="pos-prod-img" src="${esc(p.image_url)}" alt="${esc(p.product_name)}">`:''}
    <small>${esc(p.category)}</small><h3>${esc(p.product_name)}</h3>
    ${!supplier?money(p.unit_price)+' · '+(p.quantity_in_stock>0?'In stock':'Sold out'):
    `<span class="badge ${low(p)?'badge-warning':'badge-success'}">${low(p)?p.quantity_in_stock?'Low stock':'Out of stock':'Healthy'}</span>
    <p>${p.quantity_in_stock} sellable · ${reserve(p)} backup<br>Reorder point · ${p.reorder_point} units</p>
    ${pending?'<strong>Awaiting receipt</strong>':low(p)?`<button class="btn btn-primary" onclick="openOffer(${p.sku})">Offer supply</button>`:''}
    ${history.length?`<details><summary>Delivery history (${history.length})</summary>${history.map(r=>`<p>#${r.id} · ${formatDateShort(r.created_at)} · ${r.payload.add_qty} units · ${esc(({approved:'Received',pending:'Pending',rejected:'Rejected'})[r.status])}<br>${esc(r.payload.note||'')} ${esc(r.review_note||'')}</p>`).join('')}</details>`:''}`}</article>`
  }).join('')||'No matching products.';
}
let selectedOffer;
function openOffer(id){
  const p=selectedOffer=catalogRows.find(x=>x.sku===id);
  if(!p||!low(p))return;
  const qty=Math.max(1,p.reorder_point+Math.max(1,Math.ceil(Number(p.avg_daily_demand)))-p.quantity_in_stock-reserve(p));
  byId('offerName').textContent=p.product_name;
  byId('offerStock').textContent=reserve(p)+p.quantity_in_stock>p.reorder_point?'Backup stock can cover this alert. Check with the store before sending more.':`Suggested delivery · ${qty} units to cover the reorder point plus one day of demand, after backup.`;
  byId('offerQty').value=reserve(p)+p.quantity_in_stock>p.reorder_point?'':qty;
  byId('offerNote').value=byId('offerError').textContent='';
  byId('offerDialog').showModal();
}
async function submitOffer(e){
  e.preventDefault();
  const p=selectedOffer,qty=Number(byId('offerQty').value),note=byId('offerNote').value.trim();
  if(!Number.isInteger(qty)||qty<1||qty>100000||byId('sendOffer').disabled)return;
  byId('sendOffer').disabled=true;
  try{
    if(demo){
      DB.rows=demoRows();
      const inv=DB.rows.inventory.find(i=>i.product_id===p.sku);
      if(!inv||!low(inv)||offers(p).some(r=>r.status==='pending'))throw Error('Stock or delivery status changed. Refresh the catalog.');
      submitApprovalRequest('inventory','stock_in',inv.id,`Delivery · ${p.product_name} × ${qty} units`,
        {product_id:p.sku,inv_id:inv.id,supplier_id:p.supplier_id,add_qty:qty,note});
      if(!await DB.flush())return;
    }else DB.install(await rpc({token:DB.token,offer:{product_id:p.sku,qty,note}}));
    byId('offerDialog').close();
    filterCatalog();
    byId('offerResult').textContent=`Submitted ${qty} units of ${p.product_name}. Awaiting receipt.`;
  }catch(err){byId('offerError').textContent=err.message}
  finally{byId('sendOffer').disabled=false}
}

function company(id){
  byId('company').hidden=byId('staff-role').value!=='Supplier';
  const current=DB.get('users').find(x=>x.id===id)?.supplier_id;
  byId('companyId').innerHTML='<option value="">Select company</option>'+DB.get('suppliers').filter(s=>s.status==='active').map(s=>
    `<option value="${s.id}" ${current===s.id?'selected':''}>${esc(s.supplier_name)}</option>`).join('');
}
const reserve=i=>(i.box_count||0)*(i.units_per_box||0);
function openBoxes(id){
  selectedBox=DB.get('inventory').find(i=>i.id===id);
  byId('boxTitle').textContent=DB.get('products').find(p=>p.id===selectedBox.product_id).product_name;
  byId('balance').textContent=`${selectedBox.quantity_in_stock} sellable · ${selectedBox.box_count||0} backup boxes`;
  byId('countBoxes').value=1;
  byId('packSize').value=selectedBox.units_per_box||'';
  byId('packSize').readOnly=!!selectedBox.box_count;
  byId('movement').value='receive';
  byId('boxSave').textContent=isAdmin()?'Save movement':'Request approval';
  previewBoxes();
  byId('boxes').showModal();
}
function boxPayload(){
  return {movement:byId('movement').value,count:Number(byId('countBoxes').value),size:Number(byId('packSize').value),inv_id:selectedBox.id,product_id:selectedBox.product_id};
}
function calculateBoxes(inv,{movement,count,size,product_id}){
  if(!inv||inv.product_id!==product_id||!['receive','release','return'].includes(movement)||
    ![count,size].every(n=>Number.isSafeInteger(n)&&n>0)|| (inv.box_count && inv.units_per_box!==size))return null;
  const boxes=(inv.box_count||0)+(movement==='release'?-count:count);
  const web=inv.quantity_in_stock+count*size*(movement==='release'?1:movement==='return'?-1:0);
  if(boxes<0||web<0||Math.max(count*size,boxes*size,web)>2147483647)return null;
  return {...inv,quantity_in_stock:web,box_count:boxes,units_per_box:size,last_updated:new Date().toISOString()};
}
function previewBoxes(){
  const next=calculateBoxes(selectedBox,boxPayload());
  byId('boxSave').disabled=!next;
  byId('preview').textContent=next?`After movement · ${next.quantity_in_stock} sellable + ${reserve(next)} backup = ${next.quantity_in_stock+reserve(next)} units`:'Check the quantities and available stock.';
}
function moveBoxes(p){
  const rows=DB.get('inventory'),i=rows.findIndex(r=>r.id===p.inv_id);
  const next=calculateBoxes(rows[i],p);
  if(!next){toast('Invalid movement or stock changed. Review current quantities.','error');return false}
  rows[i]=next;
  DB.set('inventory',rows);
  return true;
}
function saveBoxes(e){
  e.preventDefault();
  const p=boxPayload();
  if(!calculateBoxes(selectedBox,p))return;
  const summary=`${byId('boxTitle').textContent} · ${byId('movement').selectedOptions[0].text} · ${p.count} × ${p.size}`;
  if(isAdmin()){
    if(!moveBoxes(p))return;
    logAudit('BOX_MOVEMENT','inventory',p.inv_id,summary);
    renderInventoryTable();updateBadges();
  }else submitApprovalRequest('inventory','stock_adjust',p.inv_id,summary,p,selectedBox);
  byId('boxes').close();
}

if(demo){
  document.body.insertAdjacentHTML('beforeend','<a class="demoFlag" href="./index.html">Local demo · Sample data only</a>');
}
// Keep active internal views fresh without replacing a form or an in-progress sale.
let polling=false;
setInterval(async()=>{
  if(polling||document.hidden||!DB.token||DB.busy)return;
  const version=DB.version;
  polling=true;
  try{
    const next=await rpc({token:DB.token,poll:version});
    if(!next.rows||DB.busy||version!==DB.version||State.cart.length||
      document.querySelector('dialog[open],.modal-overlay:not(.d-none)')||State.currentPage==='profile')return;
    if(next.rows.users.find(u=>u.id===next.uid)?.role!==State.getUser()?.role)return home();
    DB.install(next);
    if(portal==='Customer'){
      syncCatalogRows(DB.rows);
      renderCustomerGrid();
      updateCustomerOrdersBadge();
      return;
    }
    if(portal==='Supplier'){
      const term=byId('findItem').value,filter=byId('catalogFilter').value;
      showCatalog(DB.rows,State.getUser().supplier_id);
      byId('findItem').value=term;byId('catalogFilter').value=filter;filterCatalog();return;
    }
    updateBadges();
    pageLoaders[State.currentPage]?.();
  }catch(e){if(e.message==='Sign in again.')home();else toast('Cannot refresh data. Check your connection.','warning')}
  finally{polling=false}
},20000);

async function pickPhoto(id){
  if(!isAdmin())return;
  const input=document.createElement('input');
  input.type='file';
  input.accept='image/png,image/jpeg,image/webp';
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file)return;
    try{
      if(file.size>12*1024*1024)throw Error('Choose a photo under 12 MB.');
      const bitmap=await createImageBitmap(file);
      const scale=Math.min(1,360/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      const rows=DB.get('products'),item=rows.find(p=>p.id===id);
      if(!item||!isAdmin())return;
      item.image_url=canvas.toDataURL('image/jpeg',0.82);
      DB.set('products',rows);
      logAudit('PRODUCT_PHOTO','product',id,'Updated POS photo for '+item.product_name);
      if(!await DB.flush())return;
      filterPOSProducts();
      toast('Photo saved to POS and catalog.');
    }catch(err){toast(err.message||'Unable to read photo.','error')}
  };
  input.click();
}
