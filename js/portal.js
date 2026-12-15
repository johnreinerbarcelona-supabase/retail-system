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
  catalogRows=rows.products.filter(p=>p.status==='active' && (portal==='Customer'||p.supplier_id===supplier)).map(p=>({...p,...rows.inventory.find(i=>i.product_id===p.id)}));
  byId('login-screen').classList.add('d-none');
  byId('catalog').hidden=false;
  byId('catalog').innerHTML=`<button class="back" onclick="home()">← ${supplier?'Sign out':'All portals'}</button>
    <h1>${supplier?esc(company?.supplier_name||'Supplier catalog'):'Store catalog'}</h1>
    <input type="search" class="form-control" placeholder="Search by product or category" aria-label="Search catalog" oninput="filterCatalog(this.value)">
    <section id="results"></section>`;
  filterCatalog('');
}
function filterCatalog(term){
  byId('results').innerHTML=catalogRows.filter(p=>(p.product_name+' '+p.category).toLowerCase().includes(term.toLowerCase())).map(p=>
    `<article><small>${esc(p.category)}</small><h3>${esc(p.product_name)}</h3>
    ${portal==='Customer'?money(p.unit_price)+' · '+(p.quantity_in_stock>0?'In stock':'Sold out'):
    `${p.quantity_in_stock||0} sellable · ${reserve(p)} in backup<br>${p.quantity_in_stock+reserve(p)<=p.reorder_point?'Restock needed':'Stock sufficient'}`}</article>`).join('')||'No matching products.';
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
  if(polling||document.hidden||!DB.token||portal==='Supplier'||DB.busy)return;
  const version=DB.version;
  polling=true;
  try{
    const next=await rpc({token:DB.token,poll:version});
    if(!next.rows||DB.busy||version!==DB.version||State.cart.length||
      document.querySelector('dialog[open],.modal-overlay:not(.d-none)')||State.currentPage==='profile')return;
    if(next.rows.users.find(u=>u.id===next.uid)?.role!==State.getUser()?.role)return home();
    DB.install(next);
    updateBadges();
    pageLoaders[State.currentPage]?.();
  }catch(e){if(e.message==='Sign in again.')home();else toast('Cannot refresh data. Check your connection.','warning')}
  finally{polling=false}
},20000);
