'use strict';
const $ = id => document.getElementById(id);
const items = new Map(catalog.map(item => [item.id,item]));
const pad = n => String(n).padStart(2,'0');
const clock = seconds => pad(Math.floor(seconds/60))+':'+pad(seconds%60);
const email = 'madurashayamal@gmail.com';
const carousel = [46,47,48,49,50];
const slideNames = ['The opening silhouette','Sleeve construction','The back of the polo','Defining the waist','Chest and arms'];
const projects = [
  {name:'The menswear guides',tag:'Editorial',ids:[159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,153,154,155,156,157,158],covers:[153,159],colour:'#bbab91',note:'Serif titles, portrait photography and a consistent page rhythm.'},
  {name:'Fabric in focus',tag:'Product marketing',ids:[116,125],covers:[116,125],colour:'#697e91',note:'Colour and stitching become the subject of two social posts.'},
  {name:'Eid greetings',tag:'Seasonal',ids:[97,101],covers:[97],colour:'#806349',note:'Two interpretations of a seasonal greeting.'},
  {name:'The shirt label',tag:'Print',ids:[184,185,186,187,188,189],covers:[184,186],colour:'#939488',note:'Label and tag artwork designed for a small printed format.'}
];
const movies = [
  {id:234,name:'Precision Fit',tag:'Website product film'},
  {id:193,name:'Loop carousel',tag:'Social video'},
  {id:232,name:'Brand outro',tag:'Motion graphics'}
];
function el(tag,cls,text){
  const node=document.createElement(tag);
  if(cls) node.className=cls;
  if(text!==undefined) node.textContent=text;
  return node;
}
function imageFor(id,alt){
  const img=el('img');img.src=items.get(id).thumb;img.alt=alt||'';img.loading='lazy';return img;
}
function button(cls,label,handler){
  const node=el('button',cls,label);node.type='button';node.addEventListener('click',handler);return node;
}
function mediaSlide(id,title,group){
  return {id,title:title||items.get(id).title,group:group||items.get(id).folders.join(' / ')};
}
const metaAds = catalog.filter(item => item.folders[0] === 'Meta campaigns' && ![33, 34, 38].includes(item.id));
const metaSlides = metaAds.map((item, i) => mediaSlide(item.id, 'Meta ad '+pad(i+1), 'Meta advertising'));
const metaIndex = new Map(metaAds.map((item, i) => [item.id, i]));
function makeShelf(container, choose) {
  const shelf = el('div', 'shelf-scroll');
  shelf.setAttribute('role','group');
  shelf.setAttribute('aria-label','Meta advertising designs');
  const covers = metaAds.map((item, i) => {
    const cover = button('shelf-cover', undefined, () => choose(i));
    cover.setAttribute('aria-label','Inspect Meta ad '+pad(i+1));
    cover.append(imageFor(item.id),el('span','shelf-number',pad(i+1)));
    shelf.append(cover);
    return cover;
  });
  function pan(direction) {
    shelf.scrollBy({left: direction*shelf.clientWidth*.75,behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  const left=button('shelf-pan','←',()=>pan(-1)), right=button('shelf-pan','→',()=>pan(1));
  left.setAttribute('aria-label','Scroll shelf left');right.setAttribute('aria-label','Scroll shelf right');
  const row=el('div','shelf-row');row.append(left,shelf,right);container.append(row);
  return index => {
    covers.forEach((cover,i)=>cover.setAttribute('aria-pressed',String(i===index)));
    if(index>=0){
      const cover=covers[index];
      shelf.scrollLeft=cover.offsetLeft-shelf.clientWidth/2+cover.offsetWidth/2;
    }
  };
}
$('meta-total').textContent=metaAds.length+' designs';
const markHomeAd = makeShelf($('home-shelf'), i => openViewer(metaSlides,i));
const campaignSlides=carousel.map((id,i)=>mediaSlide(id,slideNames[i],'Marshall Menswear / Polo carousel'));
let caseIndex=0;
function showCase(index){
  caseIndex=(index+carousel.length)%carousel.length;
  const id=carousel[caseIndex];
  $('case-image').src=items.get(id).preview || items.get(id).thumb;
  // Hosted previews use the full export. The offline lightbox also opens the full export.
  if(items.get(id).src) $('case-image').src=items.get(id).src;
  $('case-image').alt=slideNames[caseIndex]+' — Marshall Menswear';
  $('case-count').textContent=pad(caseIndex+1)+' / 05';
  [...$('case-thumbs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===caseIndex)));
}
carousel.forEach((id,i)=>{
  const b=button('',undefined,()=>showCase(i));b.setAttribute('aria-label','Slide '+(i+1)+', '+slideNames[i]);b.append(imageFor(id));$('case-thumbs').append(b);
});
$('case-prev').onclick=()=>showCase(caseIndex-1);
$('case-next').onclick=()=>showCase(caseIndex+1);
document.querySelector('.case').addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();showCase(caseIndex+(e.key==='ArrowRight'?1:-1));}
});
$('case-open').onclick=()=>openViewer(campaignSlides,caseIndex);
showCase(0);
function caption(card,tag,title,note){
  const c=el('span','caption');c.append(el('small','',tag),el('strong','',title));if(note)c.append(el('span','note',note));card.append(c);
}
function showProjects(tag){
  $('design-grid').replaceChildren();
  [...$('design-filters').children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===tag)));
  projects.filter(p=>tag==='All collections'||p.tag===tag).forEach(p=>{
    const b=button('project',undefined,()=>openViewer(p.ids.map(id=>mediaSlide(id,items.get(id).title,p.name))));
    const art=el('span','art');art.style.setProperty('--card',p.colour);p.covers.forEach(id=>art.append(imageFor(id)));b.append(art);
    caption(b,p.tag,p.name,p.note);$('design-grid').append(b);
  });
}
['All collections',...new Set(projects.map(p=>p.tag))].forEach(tag=>$('design-filters').append(button('',tag,()=>showProjects(tag))));
showProjects('All collections');
$('reel-time').textContent=clock(items.get(215).seconds);
$('reel').onclick=()=>openViewer([mediaSlide(215,'Marshall in motion','Featured fashion reel')]);
movies.forEach(m=>{
  const b=button('movie',undefined,()=>openViewer([mediaSlide(m.id,m.name,m.tag)]));
  const art=el('span','art');art.append(imageFor(m.id),el('b','','▶ '+clock(items.get(m.id).seconds)));b.append(art);caption(b,m.tag,m.name);$('motion-grid').append(b);
});
let archiveItems=[];
function openArchive(kind){
  archiveItems=catalog.filter(x=>kind==='video'?x.kind==='video':x.kind!=='video');
  $('archive-design').setAttribute('aria-pressed',String(kind==='design'));
  $('archive-video').setAttribute('aria-pressed',String(kind==='video'));
  const folders=new Set();
  for(const item of archiveItems) item.folders.forEach((_,i)=>folders.add(item.folders.slice(0,i+1).join(' / ')));
  $('archive-filter').replaceChildren(new Option('All collections',''));
  [...folders].sort().forEach(f=>$('archive-filter').add(new Option(f,f)));
  populateArchive();
  if (!$('archive').open) $('archive').showModal();
  $('archive').scrollTop=0;
}
function populateArchive(){
  const filter=$('archive-filter').value;
  const found=archiveItems.filter(x=>!filter||x.folders.some((_,i)=>x.folders.slice(0,i+1).join(' / ')===filter));
  const slides=found.map(x=>mediaSlide(x.id));
  $('archive-count').textContent=found.length+' works';$('archive-grid').replaceChildren();
  found.forEach((x,i)=>{
    const b=button('archive-entry',undefined,()=>openViewer(slides,i));b.append(imageFor(x.id),el('span','',x.title+(x.kind==='video'?' · '+clock(x.seconds):'')));$('archive-grid').append(b);
  });
}
$('archive-design').onclick=()=>openArchive('design');
$('archive-video').onclick=()=>openArchive('video');
$('archive-filter').onchange=populateArchive;
$('all-video').onclick=()=>openArchive('video');$('all-design').onclick=()=>openArchive('design');
const deck=[
 {title:'Madura Shyamal',group:'Introduction',body:'Graphic Designer & Video Editor. Three years of remote freelance work across digital campaigns, print and short-form video.'},
 {shelf:true,title:'Meta ad shelf',group:'Advertising'},
 ...metaSlides,
 ...campaignSlides,
 mediaSlide(116,'Colour in cotton','Product campaigns'),mediaSlide(125,'Stitching and construction','Product campaigns'),
 mediaSlide(153,'The Ultimate Color Matching Guide','Editorial design'),mediaSlide(159,'The Art of Looking Sharp','Editorial design'),mediaSlide(184,'Shirt label','Print design'),
 mediaSlide(215,'Marshall in motion','Featured reel'),
 ...movies.map(m=>mediaSlide(m.id,m.name,m.tag)),
 {title:'Design and editing in practice',group:'About & skills',body:'Since 2023 I have created campaign graphics and product video for Marshall Menswear. My toolkit includes Photoshop for retouching, Illustrator for print preparation, Premiere Pro and CapCut for editing, and After Effects for motion graphics.'},
 {title:"Let’s create something meaningful.",group:'Contact',body:'Madura Shyamal · Graphic Designer & Video Editor',contact:true}
];
let slides=[],position=0,presentation=false,currentURL=null,opener=null;
let viewerRequestedFullscreen=false;
function selectAd(index){
  const target=slides.findIndex(slide=>slide.id===metaAds[index].id);
  if(target>=0){position=target;renderSlide();return;}
  slides=metaSlides;position=index;presentation=false;renderSlide();
}
const viewerShelf = makeShelf($('viewer-shelf'),selectAd);
const shelfActions=el('div','shelf-actions');
const nextChapter=button('under','Continue presentation →',()=>{
  const next=slides.findIndex(slide=>slide.id===carousel[0]);
  if(next<0)return;
  position=next;renderSlide();$('next').focus();
});
shelfActions.append(nextChapter);$('viewer-shelf').append(shelfActions);
$('guide-present').onclick=()=>openViewer(deck,0,true);
$('guide-design').onclick=()=>openArchive('design');
$('guide-video').onclick=()=>openArchive('video');
function release(){
  const v=$('stage').querySelector('video');
  if(v){v.pause();v.removeAttribute('src');v.load();}
  $('stage').replaceChildren();if(currentURL){URL.revokeObjectURL(currentURL);currentURL=null;}
}
function sourceFor(item){
  if(item.src)return item.src;
  const encoded = $('asset-'+item.id).textContent;
  let bytes;
  if (typeof Uint8Array.fromBase64 === 'function') {
    bytes = Uint8Array.fromBase64(encoded);
  } else {
    const decoded = atob(encoded);
    bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([bytes],{type:item.mime || {image:'image/webp',pdf:'application/pdf',video:'video/mp4'}[item.kind]}));
}
function fullSource(item){
  const url=sourceFor(item);
  if(!item.src)currentURL=url;
  return url;
}
function openViewer(sequence,start=0,isPresentation=false){
  opener=document.activeElement;slides=sequence;position=start;presentation=isPresentation;
  $('viewer').showModal();renderSlide();$('exit').focus();
}
function renderSlide(){
  release();const slide=slides[position], stage=$('stage');
  $('view-type').textContent=(presentation?'Presentation / ':'')+slide.group;
  $('view-title').textContent=slide.title;$('view-count').textContent=pad(position+1)+' / '+pad(slides.length);
  $('previous').disabled=position===0;$('next').disabled=position===slides.length-1;
  const adIndex=metaIndex.get(slide.id);
  const inShelf=slide.shelf || adIndex!==undefined;
  $('viewer-shelf').hidden=!inShelf;
  $('viewer').classList.toggle('with-shelf',!!inShelf);
  shelfActions.hidden=!presentation;
  if(inShelf)viewerShelf(adIndex ?? -1);
  if(slide.shelf){
    const block=el('div','shelf-intro');
    block.append(el('small','','Meta campaigns'),el('h3','','Explore the ad shelf.'),el('p','','Select any cover below to enlarge it. Previous and Next move between ads. Continue presentation takes you to the next collection.'));
    const samples=el('div','shelf-samples');
    [0,Math.floor(metaAds.length/2),metaAds.length-1].forEach(i=>{
      const b=button('',undefined,()=>selectAd(i));
      b.setAttribute('aria-label','Open ad '+pad(i+1));b.append(imageFor(metaAds[i].id));samples.append(b);
    });
    block.append(samples);stage.append(block);return;
  }
  if(!slide.id){
    const block=el('div','slide-copy');block.append(el('small','',slide.group),el('h3','',slide.title),el('p','',slide.body));
    if(slide.contact){const a=el('a','',email);a.href='mailto:'+email;block.append(a);}
    if(slide.contact){
      const all=button('primary','Browse every design and video',()=>{ $('viewer').close(); openArchive('design'); });
      block.append(el('br'),all);
    }
    stage.append(block);return;
  }
  const item=items.get(slide.id),src=fullSource(item);
  if(item.kind==='image'){
    const img=el('img');img.alt=slide.title;img.src=src;stage.append(img);
  }else if(item.kind==='video'){
    const video=el('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.poster=item.thumb;video.src=src;
    video.setAttribute('aria-label',slide.title);stage.append(video);
    const hint=el('div','playback-hint');
    hint.hidden=true;stage.append(hint);
    function showAction(label,action){
      hint.replaceChildren(button('primary',label,action));hint.hidden=false;
    }
    function retry(){
      video.play().catch(()=>{ hint.textContent='Use the video controls to start playback.';hint.hidden=false; });
    }
    video.addEventListener('playing',()=>{
      if(!video.muted)hint.hidden=true;
    });
    video.addEventListener('volumechange',()=>{ if(!video.muted)hint.hidden=true; });
    video.addEventListener('error',()=>{
      hint.textContent='This video could not be opened in this browser.';
      hint.hidden=false;
    });
    video.play().catch(async error => {
      if (!video.isConnected || error.name !== 'NotAllowedError' || video.muted) return;
      video.muted=true;
      try { await video.play(); }
      catch { if(video.isConnected)showAction('Play video',retry);return; }
      if(video.isConnected && video.muted)showAction('Enable sound',()=>{video.muted=false;hint.hidden=true;});
    });
  }else{
    const box=el('div','pdf');const frame=el('iframe');frame.src=src;frame.title=slide.title;
    const a=el('a','','Open PDF in a new tab ↗');a.href=src;a.target='_blank';a.rel='noopener';box.append(frame,a);stage.append(box);
  }
}
function step(delta){const next=position+delta;if(next>=0&&next<slides.length){position=next;renderSlide();}}
$('previous').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('present').onclick=()=>openViewer(deck,0,true);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$('viewer').addEventListener('close',()=>{
  const lastAd = metaIndex.get(slides[position]?.id);
  if (slides === metaSlides && lastAd !== undefined) markHomeAd(lastAd);
  release();
  if (viewerRequestedFullscreen && document.fullscreenElement === document.documentElement)
    document.exitFullscreen().catch(()=>{});
  viewerRequestedFullscreen=false;
  if (!$('archive').open || $('archive').contains(opener)) opener?.focus();
});
$('viewer').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();$('viewer').close();}
  else if(['ArrowRight','ArrowLeft'].includes(e.key)&&(presentation||e.target.tagName!=='VIDEO')){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}
});
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else { await document.documentElement.requestFullscreen(); viewerRequestedFullscreen=true; }}
  catch{$('full').textContent='Fullscreen unavailable';}
};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Windowed':'Fullscreen';});
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(email);$('copy-status').textContent='Email copied';}
  catch{const t=el('textarea');t.value=email;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();$('copy').focus();$('copy-status').textContent=ok?'Email copied':'Select the email address to copy it.';}
};
const navLinks=[...document.querySelectorAll('nav a')];
function updateNavigation(){
  const current=[...navLinks].reverse().find(a=>document.querySelector(a.hash).getBoundingClientRect().top<=innerHeight*.35)||navLinks[0];
  navLinks.forEach(a=>{if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
}
let queued=false;addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{updateNavigation();queued=false;});}},{passive:true});updateNavigation();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('enter');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.section-heading,.subheading,.hero-copy').forEach(node => observer.observe(node));
}



// A native horizontal scroller keeps the four panels in their authored order.
function setupSpiderCarousel(){
  const track=$('spider-track'), ids=[199,196,197,198];
  const names=['Motion opener','The thread','The web','Marshall Menswear bag'];
  const video=el('video'),play=$('spider-play');
  video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';
  video.poster=items.get(ids[0]).thumb;video.setAttribute('aria-label',names[0]);
  let active=0,visible=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing=false;
  const stills=[];
  function mark(){
    $('spider-count').textContent=(active+1)+' / '+ids.length;
    $('spider-prev').disabled=active===0;$('spider-next').disabled=active===ids.length-1;
    play.hidden=active!==0;
    for(const group of [$('spider-picks'),$('spider-dots')])
      [...group.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
  }
  function showPlaying(value){
    playing=value;
    play.textContent=playing?'Pause motion':'Play motion';
  }
  function sync(fromButton=false){
    if((!visible&&!fromButton)||document.hidden||document.querySelector('dialog[open]')||active!==0||paused){
      video.pause();showPlaying(false);return;
    }
    if(!video.hasAttribute('src'))video.src=sourceFor(items.get(ids[0]));
    if(fromButton||video.paused)video.play().catch(()=>{if(video.paused)showPlaying(false);});
  }
  function go(i){
    const index=Math.max(0,Math.min(i,ids.length-1));
    track.scrollTo({left:index*track.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  ids.forEach((id,i)=>{
    const frame=el('div','spider-frame');frame.setAttribute('aria-label',(i+1)+' of 4: '+names[i]);
    if(i===0)frame.append(video);
    else{const img=imageFor(id,names[i]);img.draggable=false;frame.append(img);stills.push([img,items.get(id)]);}
    track.append(frame);
    for(const group of [$('spider-picks'),$('spider-dots')]){
      const b=button('',undefined,()=>go(i));b.setAttribute('aria-label','Show '+names[i]);
      if(group.id==='spider-picks')b.append(imageFor(id));group.append(b);
    }
  });
  function observePosition(){
    const index=Math.min(ids.length-1,Math.max(0,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));
    if(index!==active){active=index;mark();sync();}
  }
  track.addEventListener('scroll',observePosition,{passive:true});
  $('spider-prev').onclick=()=>go(active-1);$('spider-next').onclick=()=>go(active+1);
  track.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1));}};
  video.onplaying=()=>showPlaying(true);
  video.onpause=()=>{if(video.paused)showPlaying(false);};
  // A pending autoplay request already clears video.paused, before playback starts.
  play.onclick=()=>{paused=playing;sync(true);};
  const watch=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible){for(const [img,item] of stills.splice(0))img.src=sourceFor(item);}
    sync();
  },{threshold:0.15});
  watch.observe(track);
  const modals=new MutationObserver(()=>sync());
  document.querySelectorAll('dialog').forEach(d=>modals.observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',()=>sync());
  mark();
}
setupSpiderCarousel();
