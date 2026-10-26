(function(){
const C=window.FJ_CONFIG||{};let sb=null,L=C.LINKS||{};
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const toast=m=>{const t=document.createElement('div');t.className='fj-toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),4500)};
const OPT={watch:['Watch live','Choose where you’d like to watch our services.',[['youtube','YouTube'],['facebook','Facebook'],['instagram','Instagram']]],
 listen:['Listen on the go','Choose where you’d like to listen.',[['spotify','Spotify'],['podbean','Podbean']]]};
function openModal(k){const o=OPT[k],m=document.createElement('div');m.className='fj-modal';
 m.innerHTML='<div class="fj-box"><button class="fj-x" aria-label="Close">×</button><h3>'+o[0]+'</h3><p>'+o[1]+'</p>'+o[2].map(p=>L[p[0]]?'<a class="fj-opt" target="_blank" rel="noopener" href="'+esc(L[p[0]])+'">'+p[1]+' <span>→</span></a>':'<span class="fj-opt off">'+p[1]+' <span>Coming soon</span></span>').join('')+'</div>';
 m.addEventListener('click',e=>{if(e.target===m||e.target.className==='fj-x')m.remove()});document.body.appendChild(m)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b){e.preventDefault();openModal(b.dataset.open)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=$('.fj-modal');if(m)m.remove()}});

const val=(f,s)=>{const e=$(s,f);return e?e.value.trim():''},T=s=>(s||'').replace(/^[^-]*- /,'');
function build(k,v,f){const base={name:v.name,email:v.email};
 const tok=Math.random().toString(36).slice(2,10).toUpperCase();
 return({
 newsletter:['newsletter_subscribers',{email:v.email},'Thanks for subscribing!'],
 contact:['contact_messages',{...base,phone:v.phone,subject:v.sel[0],message:v.msg},'Thank you - we’ll reply within 1–2 business days.'],
 message:['contact_messages',{...base,subject:'Message for '+((($('.lead-name')||$('#ld-name'))||{}).textContent||'a leader'),message:v.msg},'Your message has been sent.'],
 prayer:['prayer_requests',{name:v.name,email:v.email||null,category:T(v.sel[0])||null,content:v.msg,confidential:v.chk},'Your prayer request has been received.'],
 testimony:['testimonies',{name:v.name,category:T(v.sel[0]),format:T(v.sel[1]),content:v.msg,public_ok:v.chk},'Thank you for sharing - our team will review it.'],
 ministry_join:['ministry_signups',{ministry_slug:(($('[data-slug]')||{dataset:{}}).dataset.slug)||null,...base,phone:v.phone,involvement:v.sel[0]},'Thank you - the ministry will be in touch.'],
 membership:['membership_registrations',{first_name:v.name.split(' ')[0]||v.name,last_name:v.name.split(' ').slice(1).join(' ')||'',phone:v.phone,email:v.email,country:v.sel[0],attending_since:v.sel[1],baptized:v.sel[2],ministry_interest:v.sel[3],notes:v.msg,status:'pending'},'Thank you! We will be in touch within 48 hours to confirm your registration.'],
 rsvp:['event_registrations',{event_title:v.sel[0],...base,phone:v.phone,volunteer:v.chk,checkin_token:tok},'You’re registered! Your check-in code: '+tok],
 donation:['donations',{donor_name:v.name,donor_email:v.email,amount_kes:parseInt(($('#amtLabel')||{textContent:''}).textContent.replace(/\D/g,''))||0,fund:(($('input[name=fund]:checked',f)||{}).parentNode||{textContent:''}).textContent.trim(),method:(($('.pt.active',f)||{}).textContent)||'',phone:v.phone,recurring:v.chk},'']
 })[k]}
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();
 if(!sb){toast('The site isn’t connected to its database yet.');return}
 const v={name:val(f,'input[type=text]'),email:val(f,'input[type=email]'),phone:val(f,'input[type=tel]'),msg:val(f,'textarea'),sel:$$('select',f).map(s=>s.value),chk:!!(($('input[type=checkbox]',f))||{}).checked};
 const r=build(f.dataset.form,v,f);if(!r)return;
 sb.from(r[0]).insert(r[1]).then(x=>{if(x.error){toast('Sorry, that didn’t go through. Please try again.');return}
  if(f.dataset.form==='donation'){$('#giveDone').style.display='block';f.style.display='none'}else{f.reset();toast(r[2])}})});

const sc=d=>'<div class="s-card"><div class="s-thumb"><span class="tag">'+esc(d.series||'Sermon')+'</span><div class="mini-play"></div></div><div class="s-body"><div class="date">'+esc(d.date)+' · '+esc(d.speaker)+'</div><h4>'+esc(d.title)+'</h4><div class="verse">'+esc(d.scripture)+'</div><div class="links">'+[['video_url','Video'],['audio_url','Audio'],['notes_url','Notes']].filter(p=>d[p[0]]).map(p=>'<a href="'+esc(d[p[0]])+'" target="_blank" rel="noopener">'+p[1]+'</a>').join('')+'</div></div></div>';
async function sermons(){const g=$('.sermon-grid');if(!g)return;const {data}=await sb.from('sermons').select('*').eq('published',true).order('date',{ascending:false});if(!data||!data.length)return;
 const sel=$$('.filter-bar select'),keys=['speaker','series','topic'],q=$('.filter-bar input');const pg=$('.pagination');if(pg)pg.remove();
 sel.forEach((s,i)=>{const first=s.options[0].text;s.innerHTML='<option>'+first+'</option>'+[...new Set(data.map(d=>d[keys[i]]).filter(Boolean))].map(x=>'<option>'+esc(x)+'</option>').join('')});
 const draw=()=>{const t=(q.value||'').toLowerCase(),f=sel.map(s=>s.selectedIndex>0?s.value:'');
  g.innerHTML=data.filter(d=>keys.every((k,i)=>!f[i]||d[k]===f[i])&&(!t||(d.title+' '+d.scripture+' '+d.speaker).toLowerCase().includes(t))).map(sc).join('')||'<p>No sermons found.</p>'};
 sel.forEach(s=>s.onchange=draw);q.oninput=draw;const b=$('.filter-bar .btn');if(b)b.onclick=e=>{e.preventDefault();draw()};draw()}
async function events(){const l=$('.events-list');if(!l)return;const {data}=await sb.from('events').select('*').eq('published',true).gte('event_date',new Date().toISOString().slice(0,10)).order('event_date');if(!data||!data.length)return;
 l.innerHTML=data.slice(0,$('.cal-toolbar')?99:4).map(e=>{const d=new Date(e.event_date);return '<div class="event-row"><div class="event-date"><div class="d">'+('0'+d.getDate()).slice(-2)+'</div><div class="m">'+d.toLocaleString('en',{month:'short'})+'</div></div><div class="event-info"><div class="event-cat">'+esc(e.category)+'</div><h4>'+esc(e.title)+'</h4><p>'+esc(e.description||'')+(e.location?' · '+esc(e.location):'')+'</p></div><a href="events.html#rsvp" class="btn btn-gold" style="padding:10px 18px;font-size:13px;">RSVP</a></div>'}).join('');
 const s=$('#rsvp select');if(s)s.innerHTML=data.map(e=>'<option>'+esc(e.title)+'</option>').join('')}
async function ministries(){const {data}=await sb.from('ministries').select('*').eq('published',true);(data||[]).forEach(m=>{
 $$('.min-card[data-slug="'+m.slug+'"] .min-led').forEach(e=>e.textContent='Led by '+m.leader_name);
 const s=$('.lead-section[data-slug="'+m.slug+'"]');if(!s)return;
 const set=(q,t)=>{const e=$(q,s);if(e&&t)e.textContent=t};set('.lead-name',m.leader_name);set('.lead-role',m.leader_title);set('.lead-bio',m.leader_bio);
 const tel=$('a[href^="tel:"]',s),ml=$('a[href^="mailto:"]',s);if(tel&&m.leader_phone){tel.href='tel:'+m.leader_phone.replace(/[^\d+]/g,'');tel.textContent=m.leader_phone}if(ml&&m.leader_email){ml.href='mailto:'+m.leader_email;ml.textContent=m.leader_email}
 if(m.leader_photo_url){const p=$('.lead-photo',s);p.style.backgroundImage='url("'+m.leader_photo_url+'")';p.classList.add('has-photo')}})}
async function testimonies(){const g=$('.test-masonry');if(!g)return;const {data}=await sb.from('testimonies').select('*').eq('status','approved').order('created_at',{ascending:false});if(!data||!data.length)return;
 g.innerHTML=data.map(t=>'<div class="test-card"><span class="fmt">Written · '+esc(t.category)+'</span><p>“'+esc(t.content)+'”</p><div class="who"><div class="avatar"></div><span>'+esc(t.name)+'</span></div></div>').join('')}


async function loadMinistryMembers(){
 const sec=document.querySelector('.members-section');if(!sec)return;
 const slug=sec.dataset.membersSlug;if(!slug)return;
 const grid=document.getElementById('members-grid-'+slug);if(!grid)return;
 const {data,error}=await sb.from('ministry_signups').select('name,involvement,created_at').eq('ministry_slug',slug).eq('status','approved').order('created_at',{ascending:false});
 if(error||!data||!data.length){grid.innerHTML='<p class="members-empty">No approved members listed yet. Be the first to join!</p>';return;}
 grid.innerHTML=data.map(function(m){
  var initials=(m.name||'?').split(' ').map(function(w){return w[0]}).join('').slice(0,2).toUpperCase();
  var date=m.created_at?new Date(m.created_at).toLocaleDateString('en-KE',{month:'short',year:'numeric'}):'';
  return '<div class="member-card"><div class="member-avatar">'+initials+'</div><div class="member-info"><div class="mname">'+esc(m.name)+'</div><div class="mrole">'+esc(m.involvement||'Member')+'</div><div class="mdate">Joined '+date+'</div></div></div>';
 }).join('');
}if(!C.SUPABASE_ANON_KEY)return;
const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
s.onload=async()=>{sb=supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
 const r=await sb.from('site_settings').select('value').eq('key','links').maybeSingle();if(r.data&&r.data.value)L=r.data.value;
 sermons();events();ministries();testimonies();loadMinistryMembers()};
document.head.appendChild(s);
})();
