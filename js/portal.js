let portal, catalogRows=[], selectedBox;
const portals={Customer:['pos','Browse prices and availability'],Admin:['dashboard','Sales, accounts and approvals'],Supplier:['suppliers','Your products and restock needs'],Staff:['staff','Inventory and cashier sign-in']};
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
    try{showCatalog(demo?demoRows():await rpc({catalog:true}))}
    catch{byId('connection').textContent='Catalog unavailable. Please try again later.'}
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
      if(!u || !({Staff:['Cashier','Staff'],Admin:['Administrator'],Supplier:['Supplier']}[portal].includes(u.role))) throw Error('Check your portal and credentials.');
      DB.install({rows,uid:u.id});
    }else DB.install(await rpc({username,password,portal}));
    e.target.reset();
    if(portal==='Supplier') showCatalog(DB.rows,State.getUser().supplier_id);
    else showApp();
  }catch(err){
    error.textContent=err instanceof TypeError?'Cannot connect to the retail database. Please retry.':err.message;
    error.classList.remove('d-none');
  }finally{button.disabled=false}
}
function showCatalog(rows,supplier){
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
