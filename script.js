async function loadPosts() {
  const res = await fetch("http://localhost:5000/api/posts");
  const data = await res.json();
  console.log(data);
}

loadPosts();
const feedEl = document.getElementById('feed');
const verifiedEl = document.getElementById('verifiedList');
const nodes = document.querySelectorAll('.node');
const nowEl = document.getElementById('localTime');
const postBtn = document.getElementById('postBtn');
const exportBtn = document.getElementById('exportBtn');

const STORE_KEY = 'resiliencehub_v1';
let state = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || {
  posts: [
    {id:uid(),type:'info',title:'Community Kitchen',desc:'Temporary kitchen at Community Center A — serving 200 meals/day',loc:'Ward 4',verified:true,ts:Date.now(),node:'n3'},
    {id:uid(),type:'request',title:'Medicines needed',desc:'Insulin and first-aid kits needed near Market Road',loc:'Market Road',verified:false,ts:Date.now()-1000*60*40,node:'n2'},
  ],
  user:{name:''}
};

function uid(){return 'id'+Math.random().toString(36).slice(2,9)}
function save(){localStorage.setItem(STORE_KEY,JSON.stringify(state));render()}
function timeSince(ts){const s=Math.floor((Date.now()-ts)/1000); if(s<60) return s+'s ago'; if(s<3600) return Math.floor(s/60)+'m ago'; if(s<86400) return Math.floor(s/3600)+'h ago'; return Math.floor(s/86400)+'d ago'}
function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

function render(){
  feedEl.innerHTML='';
  const posts = state.posts.slice().sort((a,b)=>b.ts-a.ts);
  for(const p of posts){
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<h3>${escapeHtml(p.title)}</h3><div class="meta">${p.type.toUpperCase()} • ${escapeHtml(p.loc)} • ${timeSince(p.ts)} ${p.verified?'<span style="color:var(--success);font-weight:700;margin-left:8px">VERIFIED</span>':''}</div><div style="height:8px"></div><div style="font-size:13px;color:var(--muted)">${escapeHtml(p.desc)}</div><div style="height:10px"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn ghost" data-action="verify" data-id="${p.id}">Verify</button><button class="btn" data-action="open" data-id="${p.id}">Open</button></div>`;
    feedEl.appendChild(card);
  }

  verifiedEl.innerHTML='';
  for(const v of state.posts.filter(x=>x.verified).slice(0,6)){
    const d = document.createElement('div'); d.className='card'; d.style.marginBottom='8px'; d.innerHTML = `<strong style="font-size:13px">${escapeHtml(v.title)}</strong><div class="small">${escapeHtml(v.loc)} • ${timeSince(v.ts)}</div>`; verifiedEl.appendChild(d);
  }
}

nodes.forEach(n=>n.addEventListener('click',()=>{
  const id=n.getAttribute('data-id');
  const related = state.posts.filter(p=>p.node===id);
  showModal(`<h2>Area: ${id.toUpperCase()}</h2><div style="height:8px"></div>${related.length?related.map(p=>`<div style="margin-bottom:10px"><strong>${escapeHtml(p.title)}</strong><div class="small">${escapeHtml(p.loc)} • ${timeSince(p.ts)}</div><div style="height:6px"></div><div style="font-size:13px;color:var(--muted)">${escapeHtml(p.desc)}</div></div>`).join(''):'No active posts in this area.'}`);
}));

postBtn.addEventListener('click',()=>{
  const title = document.getElementById('title').value.trim();
  const desc = document.getElementById('desc').value.trim();
  const type = document.getElementById('type').value;
  const loc = document.getElementById('loc').value.trim() || 'Unknown';
  if(!title || !desc){alert('Title aur description bharna zaruri hai.'); return}
  const p = {id:uid(),title,desc,type,loc,verified:false,ts:Date.now(),node:randomNode()};
  state.posts.push(p); save();
  document.getElementById('title').value='';
  document.getElementById('desc').value='';
  document.getElementById('loc').value='';
  flash(`Posted: ${title}`);
});

feedEl.addEventListener('click',e=>{
  const btn=e.target.closest('button'); if(!btn) return;
  const act=btn.getAttribute('data-action'); const id=btn.getAttribute('data-id');
  if(act==='verify'){const p=state.posts.find(x=>x.id===id); if(p){p.verified=!p.verified; save(); flash(p.verified?'Marked verified':'Unverified');}}
  if(act==='open'){const p=state.posts.find(x=>x.id===id); if(p){showModal(`<h2>${escapeHtml(p.title)}</h2><div class="small">${escapeHtml(p.loc)} • ${timeSince(p.ts)} ${p.verified?'<span style="color:var(--success);font-weight:700;margin-left:8px">VERIFIED</span>':''}</div><div style="height:10px"></div><div style="font-size:14px;color:var(--muted)">${escapeHtml(p.desc)}</div>`);}}
});

exportBtn.addEventListener('click',()=>{
  const blob = new Blob([JSON.stringify(state, null, 2)],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='resiliencehub_export.json'; a.click(); URL.revokeObjectURL(url);
});

function showModal(html){
  const t = document.getElementById('modalT'); const node = t.content.cloneNode(true);
  node.querySelector('#modalContent').innerHTML = html;
  node.querySelector('#closeModal').addEventListener('click',()=>{ document.body.removeChild(nodeEl); });
  const nodeEl = node.firstElementChild; document.body.appendChild(nodeEl);
}

function flash(msg){
  const el = document.createElement('div'); el.style.position='fixed'; el.style.right='22px'; el.style.bottom='22px'; el.style.background='linear-gradient(90deg,var(--accent),var(--accent2))'; el.style.padding='12px 14px'; el.style.borderRadius='10px'; el.style.fontWeight='700'; el.style.color='#012'; el.style.boxShadow='0 10px 30px rgba(16,185,129,0.08)'; el.innerText = msg; document.body.appendChild(el);
  setTimeout(()=>{el.style.transition='opacity .4s'; el.style.opacity='0'; setTimeout(()=>el.remove(),450)},1600);
}

function randomNode(){const ids=['n1','n2','n3','n4','n5'];return ids[Math.floor(Math.random()*ids.length)]}
function updateTime(){nowEl.innerText = new Date().toLocaleString('hi-IN', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'})}
setInterval(updateTime,1000*30); updateTime();

document.getElementById('userName').addEventListener('input',e=>{state.user.name=e.target.value; save()});
document.getElementById('userName').value = state.user.name || '';

render();

document.getElementById('themeToggle').addEventListener('click',()=>{navigator.share?navigator.share({title:'ResilienceHub',text:'Check this community resilience demo'}).catch(()=>alert('Share not supported')):alert('Share unsupported on this device')});

(function animateNodes(){
  const verifiedNodes = new Set(state.posts.filter(p=>p.verified).map(p=>p.node));
  document.querySelectorAll('.node').forEach(n=>{
    const id = n.getAttribute('data-id'); n.querySelector('circle:last-child').style.filter = verifiedNodes.has(id)?'url(#glow)':'';
  });
  setTimeout(animateNodes,2000);
})();
