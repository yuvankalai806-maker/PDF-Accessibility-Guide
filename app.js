const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
(function(){try{document.documentElement.dataset.theme=localStorage.getItem('pakh-theme')||'light'}catch(e){document.documentElement.dataset.theme='light'}})();
function setTheme(){document.documentElement.classList.add('swap');setTimeout(()=>document.documentElement.classList.remove('swap'),120);const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('pakh-theme',t)}catch(e){}}
function searchTopics(){const q=($('#search')?.value||'').toLowerCase(),cat=$('#category')?.value||'all';$$('[data-topic]').forEach(el=>{const ok=el.dataset.topic.toLowerCase().includes(q)&&(cat==='all'||el.dataset.part===cat);el.classList.toggle('hidden',!ok)});const n=$$('[data-topic]:not(.hidden)').length,c=$('#resultCount');if(c)c.textContent=n+' topics found'}
function fallbackCopy(text){const ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();if(ok)alert('Content copied.');else alert('Copy was not available. Please select the article text and copy manually.')}
function copyArticle(){const el=$('#articleContent')||$('#topicContent')||$('main');if(!el)return;const text=el.innerText;if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(()=>alert('Content copied.')).catch(()=>fallbackCopy(text))}else fallbackCopy(text)}
function copyTopic(){copyArticle()}
function printArticle(){window.print()}
function printTopic(){window.print()}

/* ---- redesign enhancements (page text is not edited) ---- */
(function(){
const me=document.currentScript.src, root=new URL('../',me);
function run(){
 const art=$('#topicContent')||$('#articleContent');
 const top=$('.topin');
 if(top){
  const th=[...top.querySelectorAll('button')].find(b=>/Theme/.test(b.textContent));
  if(th){const w=document.createElement('div');w.className='tools no-print';th.before(w);let z=1;try{z=+sessionStorage.z||1}catch(e){}
   const set=d=>{z=Math.min(1.4,Math.max(.8,z+d));$('main').style.zoom=z;try{sessionStorage.z=z}catch(e){}};
   [['A−',-.1,'Smaller text'],['A+',.1,'Larger text']].forEach(a=>{const b=document.createElement('button');b.className='iconbtn';b.textContent=a[0];b.setAttribute('aria-label',a[2]);b.onclick=()=>set(a[1]);w.appendChild(b)});w.appendChild(th);set(0)}
  const box=document.createElement('div');box.className='find no-print';
  box.innerHTML='<input type="search" aria-label="Search all pages" placeholder="Search all topics, tools and errors"><div></div>';top.appendChild(box);
  const i=box.firstChild,out=box.lastChild;
  i.oninput=()=>{const w=i.value.toLowerCase().trim().split(/\s+/).filter(Boolean);out.innerHTML='';if(!w.length)return;
   const hit=(window.PAGES||[]).filter(p=>w.every(x=>p[2].includes(x))).sort((a,b)=>w.every(x=>b[1].toLowerCase().includes(x))-w.every(x=>a[1].toLowerCase().includes(x))).slice(0,12);
   hit.forEach(p=>{const a=document.createElement('a');a.href=new URL(p[0],root);a.textContent=p[1];out.appendChild(a)});
   if(!hit.length)out.innerHTML='<p>No match. Try a shorter word.</p>'};
  i.onkeydown=e=>{if(e.key==='Escape'){i.value='';out.innerHTML=''}};
  const s=document.createElement('script');s.src=new URL('search-index.js',me);document.head.appendChild(s);
 }
 if(!art)return;
 /* one-sentence <pre> lines are ordinary text; numbered group titles are sub-headings */
 $$('pre').forEach(x=>{const t=x.textContent.trim();if(!t.includes('\n')&&!/[│├└<>{}]/.test(t)&&/[.]$/.test(t)){const p=document.createElement('p');p.textContent=t;x.replaceWith(p)}});
 const num=e=>e&&/^\d{1,2}\.\s+[A-Z][^.:]{2,70}$/.test(e.textContent.trim());
 $$('p').forEach(p=>{if(num(p)&&p.nextElementSibling&&!num(p.nextElementSibling)){const h=document.createElement('h3');h.className='sub';h.textContent=p.textContent.trim();p.replaceWith(h)}});
 $$('ul,ol').forEach(u=>{if(u.children.length===1&&!u.closest('.toc,aside,nav')&&num(u.firstElementChild)){const h=document.createElement('h3');h.className='sub';h.textContent=u.textContent.trim();u.replaceWith(h)}});
 /* breadcrumbs become links */
 const cr=[...document.querySelectorAll('main div, main p, main nav')].find(e=>!e.children.length&&/^(Knowledge Center|Error Library|Advanced[^\/]*|Learning Center) \//.test(e.textContent.trim()));
 if(cr){const first=document.querySelector('aside a'),parts=cr.textContent.trim().split(' / ');cr.textContent='';parts.forEach((t,i)=>{if(i)cr.append(' / ');
  const to=/^Knowledge/.test(t)?'knowledge-center/index.html':/^Error/.test(t)?'error-library.html':/^Advanced/.test(t)?'advanced-learning/index.html':/^Learning/.test(t)?'learning-center.html':null;
  const href=to?new URL(to,root).href:/^Part/.test(t)&&first?first.getAttribute('href'):null;
  if(href){const a=document.createElement('a');a.href=href;a.textContent=t;a.style.textDecoration='underline';cr.append(a)}else cr.append(t)})}
 /* arrow flows, structures, checklists and procedures */
 const tx=e=>e.textContent.trim(), isC=e=>e&&e.tagName==='P'&&/^(\||v|↓|▼)$/.test(tx(e));
 const make=(tag,cls,els)=>{const o=document.createElement(tag);o.className=cls;els[0].before(o);els.forEach(x=>{const li=document.createElement('li');li.appendChild(x);o.appendChild(li)})};
 $$('p').forEach(p=>{if(isC(p)&&(p.nextElementSibling?.tagName==='PRE'||p.previousElementSibling?.tagName==='PRE'))p.remove()});
 $$('p').forEach(p=>{if(!p.isConnected||isC(p)||p.closest('li')||!isC(p.nextElementSibling))return;const g=[p],c=[];let n=p.nextElementSibling;
  while(isC(n)){while(isC(n)){c.push(n);n=n.nextElementSibling}if(n&&n.tagName==='P'){g.push(n);n=n.nextElementSibling}}
  if(g.length>1){c.forEach(x=>x.remove());make('ol','flow',g)}});
 [...art.querySelectorAll('h2,h3')].forEach(h=>{const k=/checklist/i.test(h.textContent)?['ul','check']:/how to|step|procedure/i.test(h.textContent)?['ol','flow']:null;if(!k)return;
  let n=h.nextElementSibling;while(n&&n.tagName==='P'&&/:$/.test(tx(n)))n=n.nextElementSibling;const g=[];while(n&&n.tagName==='P'&&tx(n).length<200&&!/:$/.test(tx(n))){g.push(n);n=n.nextElementSibling}
  if(g.length>2)make(k[0],k[1],g)});
 /* join one-line <pre> pieces into a single tree diagram */
 $$('pre').forEach(p=>{if(!p.isConnected||!/[│├└]/.test(p.textContent))return;
  let first=p;const prev=p.previousElementSibling;
  if(prev&&/^(P|PRE)$/.test(prev.tagName)&&/^[A-Za-z<>\/]{1,20}$/.test(prev.textContent.trim()))first=prev;
  const lines=first===p?[]:[first.textContent.trim()];let n=first===p?p:first.nextElementSibling,all=[];
  while(n&&(n.tagName==='PRE'||(n.tagName==='P'&&/^\s*[│├└]/.test(n.textContent)))){all.push(n);lines.push(n.textContent.replace(/\n+$/,''));n=n.nextElementSibling}
  const t=document.createElement('pre');t.className='tree';t.textContent=lines.join('\n');first.before(t);all.forEach(x=>x.remove());if(first!==p)first.remove()});
 /* workflow sections become numbered step diagrams */
 [...art.querySelectorAll('h2,h3')].filter(h=>/workflow/i.test(h.textContent)).forEach(h=>{let n=h.nextElementSibling;
  while(n&&n.tagName==='P'&&/:$/.test(n.textContent.trim()))n=n.nextElementSibling;
  const run=[];while(n&&n.tagName==='P'){run.push(n);n=n.nextElementSibling}
  const t=run.map(x=>x.textContent.trim()), end=x=>/[.!?]$/.test(x);
  let groups=[],i=0;
  if(t.length>3&&!end(t[0])&&end(t[1])){while(i+1<t.length&&!end(t[i])&&end(t[i+1])){groups.push([run[i],run[i+1]]);i+=2}}
  else{while(i<t.length&&t[i].length<90&&!/:$/.test(t[i])){if(!/^[↓→]$/.test(t[i]))groups.push([run[i]]);else run[i].hidden=true;i++}}
  if(groups.length<3)return;const o=document.createElement('ol');o.className='flow';groups[0][0].before(o);
  groups.forEach(g=>{const li=document.createElement('li');li.append(...g);o.appendChild(li)})});
 $$('pre.tree').forEach(pre=>{const L=pre.textContent.split('\n').filter(x=>x.replace(/[│| ]/g,''));const pos=[...new Set(L.map(x=>x.search(/[├└]/)).filter(i=>i>=0))].sort((a,b)=>a-b);
  const top=document.createElement('ul');top.className='tv';top.dataset.text=pre.textContent;const st=[top];
  L.forEach(x=>{const d=pos.indexOf(x.search(/[├└]/))+1,li=document.createElement('li'),sp=document.createElement('span');sp.textContent=x.replace(/^[│├└─\s]+/,'');li.appendChild(sp);
   while(st.length>d+1)st.pop();while(st.length<d+1){const u=document.createElement('ul');(st[st.length-1].lastElementChild||st[st.length-1]).appendChild(u);st.push(u)}st[st.length-1].appendChild(li)});
  pre.replaceWith(top)});
 /* runs of instructions become numbered steps */
 const V=/^(Open|Run|Select|Click|Check|Verify|Review|Choose|Save|Add|Set|Use|Go|Inspect|Confirm|Test|Apply|Correct|Fix|Create|Identify|Ensure|Enter|Press|Navigate|Export|Compare|Repeat|Record|Document|Locate|Right-click|Expand|Perform|Retest|Close)\b.*\.$/;
 const isStep=x=>x&&x.tagName==='P'&&!x.className&&!x.closest('li')&&x.textContent.trim().length<200&&V.test(x.textContent.trim());
 [...art.querySelectorAll('p')].forEach(p=>{if(!isStep(p))return;const g=[p];while(isStep(g[g.length-1].nextElementSibling))g.push(g[g.length-1].nextElementSibling);
  if(g.length<3)return;const o=document.createElement('ol');o.className='flow';p.before(o);g.forEach(x=>{const li=document.createElement('li');li.appendChild(x);o.appendChild(li)})});
 /* short lines after a "...:" sentence read as a list */
 let on=false;$$('#topicContent p, #articleContent p').forEach(p=>{const t=p.textContent.trim(),pr=p.previousElementSibling;
  if(p.closest('li'))return;
  if(pr&&pr.tagName==='P'&&/:$/.test(pr.textContent.trim()))on=true;else if(!pr||pr.tagName!=='P')on=false;
  if(/:$/.test(t)||t.length>110)on=false;if(on)p.classList.add('bul')});
 /* three or more short sentences in a row read as a list */
 const short=e=>e&&e.tagName==='P'&&!e.className&&!e.closest('li')&&e.textContent.trim().length<110&&/\.$/.test(e.textContent.trim());
 [...art.querySelectorAll('p')].forEach(p=>{if(!p.isConnected||!short(p))return;const g=[p];while(short(g[g.length-1].nextElementSibling))g.push(g[g.length-1].nextElementSibling);
  if(g.length>2){const prev=p.previousElementSibling;if(prev&&prev.matches('ul.check'))g.forEach(x=>{const li=document.createElement('li');li.appendChild(x);prev.appendChild(li)});else g.forEach(x=>x.classList.add('bul'))}});
 [...art.querySelectorAll('p.bul')].forEach(p=>{if(!p.isConnected||p.parentElement.matches('ul'))return;const u=document.createElement('ul');u.className='list';p.before(u);let n=p;
  while(n&&n.matches('p.bul')){const x=n.nextElementSibling,li=document.createElement('li');n.className='';li.append(...n.childNodes);n.remove();u.appendChild(li);n=x}});
 /* heading levels, bold and italic (same words) */
 [...art.querySelectorAll('p')].forEach(p=>{if(p.closest('li,table,.no-print,.actions')||p.className||p.hidden||p.children.length)return;
  const t=p.textContent.trim(),n=p.nextElementSibling;
  if(/^[“"].*[”"]$/.test(t)||/^(Note|Important|Remember)\b.*[.]$/.test(t))p.classList.add('eg');
  const m=t.match(/^(Example|Note|Important|Alternative text|Better description|Correct|Incorrect|File name|Document title):\s*(?=\S)/i);
  if(m){const b=document.createElement('strong');b.textContent=m[0];p.textContent=t.slice(m[0].length);p.prepend(b);return}
  if(/:$/.test(t)&&t.length<60){p.classList.add('lead');return}
  if(t.length<70&&!/[.:;,!?]$/.test(t)&&/^[A-Z0-9]/.test(t)&&/[A-Za-z]{2}/.test(t)&&n&&(/^(TABLE|PRE|DIV)$/.test(n.tagName)||(n.tagName==='P'&&n.textContent.length>40&&/[.:]$/.test(n.textContent.trim())))){
   const h=document.createElement('h3');h.className='sub';h.textContent=t;p.replaceWith(h)}});
 const hs=[...art.querySelectorAll('h2')];
 if(hs.length>2){const d=document.createElement('details');d.className='toc';d.open=innerWidth>760;d.innerHTML='<summary>On this page</summary>';
  hs.forEach((h,k)=>{h.id=h.id||'s'+(k+1);const a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;d.appendChild(a)});
  (hs[0].closest('section')||hs[0]).before(d)}
 $$('button[onclick="printTopic()"]').forEach(b=>{b.textContent='Save as PDF';b.title='In the print window, choose "Save as PDF"'});
 const pg=art.parentElement.querySelector('.pagination');
 if(pg){const c=pg.cloneNode(true);c.classList.add('pgtop');(art.querySelector('.actions')||art.firstElementChild).after(c)}
 $$('button[onclick="printTopic()"]').slice(1).forEach(b=>b.remove());
 const pb=$$('main button').filter(b=>/Print|Save as PDF/.test(b.textContent));pb.slice(1).forEach(b=>b.remove());
 if(pb[0]){pb[0].textContent='Save as PDF';if(typeof savePDF==='function'){pb[0].removeAttribute('onclick');pb[0].onclick=()=>savePDF(art)}}
 const bar=document.createElement('div');bar.id='bar';document.body.appendChild(bar);
 addEventListener('scroll',()=>{bar.style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'},{passive:true});
}
document.readyState==='loading'?addEventListener('DOMContentLoaded',run):run();
})();

/* hide part cards that have no matching topic while searching or filtering */
['input','change'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(()=>{
 document.querySelectorAll('.partbox').forEach(box=>{const l=[...box.querySelectorAll('.topiclink')];if(l.length)box.style.display=l.every(a=>getComputedStyle(a).display==='none')?'none':''})},0)));

/* v2: skip link, scroll reveal and count-up (all off for reduced motion) */
(function(){const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 window.polish=function(){
  const main=document.querySelector('main');if(main&&!main.id)main.id='main';
  if(main&&!document.querySelector('.skip')){const a=document.createElement('a');a.className='skip no-print';a.textContent='Skip to content';a.href='#main';a.onclick=e=>{e.preventDefault();main.setAttribute('tabindex','-1');main.focus()};document.body.prepend(a)}
  if(calm)return;
  document.querySelectorAll('.stat strong').forEach(s=>{const n=+s.textContent;if(!n)return;const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/900);s.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f);else s.textContent=n})(t0)});
 };
 const go=()=>{try{window.polish()}catch(e){}};
 if(window.enhance){const o=window.enhance;window.enhance=function(){o();go()}}
 else document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go();
})();
