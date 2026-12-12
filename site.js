const byId = id => document.getElementById(id);
const theme = byId('theme'), toggle = byId('toggle'), nav = byId('navigation');
function syncTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  theme.querySelector('use').setAttribute('href',dark?'#sun':'#moon');
  theme.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');
}
theme.onclick = () => {
  const root=document.documentElement;
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  try { localStorage.setItem(themeKey,root.dataset.theme) } catch {}
  syncTheme();
};
syncTheme();
function menu(open) {
  nav.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.querySelector('use').setAttribute('href',open?'#close':'#menu');
}
toggle.onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target)) menu(false)});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && nav.classList.contains('open')) { menu(false); toggle.focus() }
});
const links = [...nav.querySelectorAll('a')];
function scrollSpy() {
  const end=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
  const active = end ? links.at(-1) : links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=130).at(-1) || links[0];
  links.forEach(a=> a===active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
addEventListener('scroll',scrollSpy,{passive:true});
addEventListener('resize',scrollSpy);
scrollSpy();

const citations = [
  ['article','bian2026mirror','Bian, Yingjue and Chen, Yun-Hsuan and Xu, Yuchen and Zheng, Wenyao and Sawan, Mohamad', {journal:'IEEE Transactions on Neural Systems and Rehabilitation Engineering',volume:'34',pages:'4555--4565',doi:'10.1109/TNSRE.2026.3750387'}],
  ['article','jiang2026computational','Jiang, Dunhan and Wang, Tianye and Bian, Yingjue and Tang, Shiming and Lee, Tai Sing',{journal:'Cerebral Cortex',volume:'36',number:'2',pages:'bhaf345',doi:'10.1093/cercor/bhaf345'}],
  ['misc','bian2025integrative','Bian, Yingjue and Wang, Tianye and Tang, Shiming and Lee, Tai Sing',{archivePrefix:'arXiv',eprint:'2511.22050',primaryClass:'q-bio.NC'}]
];
const dialog= document.querySelector('dialog'), detail=byId('detail');
function show(title,...children) {
  byId('dialog-title').textContent=title;
  detail.replaceChildren(...children);
  dialog.showModal();
}
function element(tag,text) {
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
dialog.onclick = e=>{
  if(e.target!==dialog) return;
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dialog.close();
};
document.querySelectorAll('[data-cite]').forEach(button=>button.onclick=()=>{
  const article=button.closest('article');
  const [type,key,author,metadata]=citations[button.dataset.cite];
  const fields={title:'{'+article.querySelector('h3').textContent.trim()+'}', author,year:article.querySelector('time').textContent,...metadata};
  const entry='@'+type+'{'+key+',\n'+Object.entries(fields).map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
  const pre=element('pre',entry), copy=element('button','Copy citation');
  copy.className='copy';
  copy.onclick=async()=>{
    try {await navigator.clipboard.writeText(entry);copy.textContent='Copied'}
    catch {window.getSelection().selectAllChildren(pre);copy.textContent='Citation selected — copy with ⌘C or Ctrl+C'}
  };
  show('BibTeX',pre,copy);
});
