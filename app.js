// File: app.js
const DB = {
  products: [],
  profiles: [],
  missions: [],
  results: []
};

const THEMES = [
  { id:'darkmix', name:'Dark Neon Misto', accents:['#00ffd1','#ff6ad5','#ff8a33'] },
  { id:'matrix', name:'Matrix Green', accents:['#00ff99','#00cc77','#009955'] },
  { id:'violet', name:'Violet Cyber', accents:['#9b7bff','#ff6ad5','#33aaff'] }
];

let pulseOn = false;
let pulseStep = 0;
let pulseTimer = null;

const STORE_KEY = 'ghost_ops_v1';
function loadStore(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw) Object.assign(DB, JSON.parse(raw));
  }catch(e){ console.warn('loadStore err',e); }
}
function saveStore(){ localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }

const els = {
  profit: ()=>document.getElementById('profit'),
  viral: ()=>document.getElementById('viral'),
  conv: ()=>document.getElementById('conv'),
  perf: ()=>document.getElementById('perf'),
  productsList: ()=>document.getElementById('productsList'),
  missionsList: ()=>document.getElementById('missionsList'),
  resultsList: ()=>document.getElementById('resultsList'),
  profilesList: ()=>document.getElementById('profilesList'),
  selTheme: ()=>document.getElementById('selTheme'),
  btnPulse: ()=>document.getElementById('btnPulse'),
  btnAddProduct: ()=>document.getElementById('btnAddProduct'),
  productTpl: ()=>document.getElementById('productTpl')
};

function seedIfEmpty(){
  if(DB.products.length===0){
    DB.products.push({title:'Mini Selador Portátil 2 em1',link:'https://shp.ee/sample',views:1200,clicks:30,eu_quero:12,sales:2,profit:50});
  }
  if(DB.missions.length===0){
    DB.missions.push({title:'Day1 - Pick 10 produtos',goal:'10',progress:0});
    DB.missions.push({title:'Day1 - Post 3 vídeos',goal:'3',progress:0});
  }
  if(DB.results.length===0){
    DB.results.push({date:'2025-11-06',videos:3,sales:0,profit:0});
  }
  saveStore();
}

function populateThemes(){
  const sel = els.selTheme();
  THEMES.forEach(t=>{
    const opt = document.createElement('option'); opt.value=t.id; opt.innerText=t.name;
    sel.appendChild(opt);
  });
  sel.value = localStorage.getItem('ghost_theme')||'darkmix';
  applyTheme(sel.value);
  sel.onchange = ()=>{ applyTheme(sel.value); localStorage.setItem('ghost_theme', sel.value); };
}

function applyTheme(id){
  const root = document.documentElement;
  const t = THEMES.find(x=>x.id===id)||THEMES[0];
  root.style.setProperty('--accent1', t.accents[0]);
  root.style.setProperty('--accent2', t.accents[1]);
  root.style.setProperty('--accent3', t.accents[2]);
}

function renderProducts(){
  const container = els.productsList(); container.innerHTML='';
  DB.products.forEach(p=>{
    const tpl = els.productTpl().content.cloneNode(true);
    tpl.querySelector('.it_title').innerText = p.title;
    tpl.querySelector('.it_sub').innerText = `${p.views} views • ${p.sales} sales • R$ ${p.profit}`;
    const btn = tpl.querySelector('.sellBtn');
    btn.onclick = ()=>window.open(p.link,'_blank');
    container.appendChild(tpl);
  });
}

function renderMissions(){
  const container = els.missionsList(); container.innerHTML='';
  DB.missions.forEach(m=>{
    const d = document.createElement('div'); d.className='item';
    d.innerHTML = `<div class="it_left"><div class="it_title">${m.title}</div><div class="it_sub">${m.progress}/${m.goal}</div></div>
      <div class="it_right"><button class="btn tiny" data-id="${m.title}">tick</button></div>`;
    const btn = d.querySelector('button'); btn.onclick = ()=>{
      if(m.progress < Number(m.goal)) m.progress+=1;
      saveStore(); renderMissions(); updateKPIs();
    };
    container.appendChild(d);
  });
}

function renderResults(){
  const c = els.resultsList(); c.innerHTML='';
  DB.results.forEach(r=>{
    const d = document.createElement('div'); d.className='item';
    d.innerHTML = `<div class="it_left"><div class="it_title">${r.date}</div><div class="it_sub">${r.videos} videos • ${r.sales} sales</div></div>
      <div class="it_right"><div class="it_sub">R$ ${r.profit}</div></div>`;
    c.appendChild(d);
  });
}

function updateKPIs(){
  const totalSales = DB.products.reduce((s,p)=>s+(Number(p.sales)||0),0);
  const totalProfit = DB.products.reduce((s,p)=>s+(Number(p.profit)||0),0);
  const totalProducts = DB.products.length;
  const conversion = totalProducts ? Math.round((totalSales/totalProducts)*100) : 0;
  els.profit().innerText = `R$ ${totalProfit.toFixed(2)}`;
  els.viral().innerText = `${totalProducts}`;
  els.conv().innerText = `${conversion}%`;
  els.perf().innerText = `${Math.min(100, Math.round((totalSales/1)*10))}`;
}

function togglePulse(start){
  pulseOn = start;
  const btn = els.btnPulse();
  btn.innerText = pulseOn ? 'Stop Pulse' : 'Start Pulse';
  if(pulseOn){
    pulseTimer = setInterval(()=>{ pulseStep = (pulseStep+1)%3; applyPulseClass(); }, 1000);
  } else {
    clearInterval(pulseTimer); pulseTimer = null; clearPulseClass();
  }
}

function applyPulseClass(){
  clearPulseClass();
  const c = ['pulse-c1','pulse-c2','pulse-c3'][pulseStep];
  document.querySelectorAll('.hud, .panel').forEach(el=>el.classList.add(c));
}

function clearPulseClass(){
  document.querySelectorAll('.hud, .panel').forEach(el=>{
    el.classList.remove('pulse-c1','pulse-c2','pulse-c3');
  });
}

function addProductQuick(){
  const title = prompt('Nome do produto (ex: Mini Selador...)');
  if(!title) return;
  const link = prompt('Link do produto (opcional):')||'';
  DB.products.push({title,link,views:0,clicks:0,eu_quero:0,sales:0,profit:0});
  saveStore(); renderProducts(); updateKPIs();
}

function init(){
  loadStore();
  seedIfEmpty();
  populateThemes();
  renderProducts(); renderMissions(); renderResults(); updateKPIs();
  els.btnPulse().onclick = ()=>{ togglePulse(!pulseOn); };
  els.btnAddProduct().onclick = addProductQuick;
  document.getElementById('btnExport').onclick = ()=>{ navigator.clipboard.writeText(JSON.stringify(DB)).then(()=>alert('Export copiado')); };
  setInterval(()=>saveStore(), 60000);
}

window.addEventListener('load', init);
