const SUPABASE_CONFIG = {
  url: 'https://wbdskxaullxypwnoeuec.supabase.co',
  anonKey: 'sb_publishable_f8PGjNu2E-Ekwc7lTN3FcA_Z1XNfYuj',
  useSupabase: true
};

const demo = location.protocol === 'file:' || location.search === '?demo';
const byId = id => document.getElementById(id);
async function rpc(body) {
  const res = await fetch(SUPABASE_CONFIG.url+'/rest/v1/rpc/retail', {
    method:'POST', headers:{apikey:SUPABASE_CONFIG.anonKey,'Content-Type':'application/json'},
    body:JSON.stringify({request:body}),signal:AbortSignal.timeout(20000)
  });
  const data=await res.json();
  if(!res.ok) throw Error(data.code==='P0001'?data.message:'Retail database unavailable. Try again later.');
  return data;
}

const DB = {
  rows:{}, original:{}, token:null, scheduled:false, busy:false,
  get(t){return structuredClone(this.rows[t]||[])},
  nextId(t){return Math.max(this.floor?.[t]||0,...this.get(t).map(r=>r.id))+1},
  set(t,rows){
    this.rows[t]=rows;
    if(!this.scheduled){
      this.scheduled=true;
      queueMicrotask(()=>this.flush());
    }
  },
  install(data){
    this.rows=data.rows;
    this.original=structuredClone(data.rows);
    this.token=data.token;
    this.version=data.version;
    this.floor=data.floor;
    State.currentUserId=data.uid;
  },
  async flush(){
    if(!this.scheduled) return !this.busy;
    this.scheduled=false;
    this.busy=true;
    document.body.inert=true;
    try{
      if(demo) localStorage.setItem('retail-demo',JSON.stringify(this.rows));
      else {
        const changes=[];
        for(const t of Object.keys(this.rows)){
          const before=new Map(this.original[t].map(r=>[r.id,r]));
          for(const row of this.rows[t]){
            if(t==='inventory' && State.getUser()?.role!=='Administrator')continue;
            if(JSON.stringify(row)!==JSON.stringify(before.get(row.id)))
              changes.push({t,row});
            before.delete(row.id);
          }
          if(t!=='audit_logs') for(const id of before.keys()) changes.push({t,id});
        }
        this.install(await rpc({token:this.token,version:this.version,changes}));
      }
      return true;
    }catch(e){
      alert('Save could not be confirmed. Sign in to check the records before retrying. '+e.message);
      home();
      return false;
    }finally{
      document.body.inert=false;
      this.busy=false;
    }
  }
};
window.addEventListener('beforeunload', e=>{if(DB.busy){e.preventDefault();e.returnValue=true}});
