(() => {
  const page=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
  const preferences=sdfStudio.read('studio:design:',AbortSignal.timeout(8000)).catch(()=>({}));
  preferences.then(values=>{for(const k of ['plum','gold','cream']){const v=values['studio:design:'+k];if(/^#[0-9a-f]{6}$/i.test(v))document.documentElement.style.setProperty('--'+k,v)}});
  async function applyPage(){
    const values=await sdfStudio.read('studio:page:'+page+':',AbortSignal.timeout(8000));
    for(const [key,value] of Object.entries(values)){
      const [, , , marker, prop]=key.split(':');
      if(!/^\d+$/.test(marker))continue;
      const el=document.querySelector('[data-studio="'+marker+'"]');if(!el)continue;
      if(prop==='text'||/^tail\d+$/.test(prop)){
        const node=prop==='text'?el.firstChild:el.children[Number(prop.slice(4))]?.nextSibling;
        if(node?.nodeType===3)node.nodeValue=node.nodeValue.replace(/\S[\s\S]*\S|\S/,()=>value);
      }else if(['alt','placeholder','aria-label'].includes(prop) || (['href','src','poster'].includes(prop)&&sdfStudio.resource(value,prop==='href'))){
        el.setAttribute(prop,value);if(el.tagName==='SOURCE')el.parentElement.load?.();
      }
    }
  }
  applyPage().catch(e=>console.warn('Using packaged page content.',e.message));
  const tiles=[...document.querySelectorAll('[data-gallery-category]')];
  if(!tiles.length)return;
  async function rotate(){
    try{await sdfStudio.galleryData()}catch{}
    const events=Object.values(window.sdfEventAlbums||{}), collections=window.sdfCollections||{};
    const decks=tiles.map(tile=>{
      const name=tile.dataset.galleryCategory;
      const items=name==='Events'?events.flatMap(a=>a.items.filter(x=>!x.video).slice(0,1)):(collections[name]?.items||[]).filter(x=>!x.video);
      return items.map(x=>x.image).filter(x=>sdfStudio.resource(x));
    });
    const settings=await preferences;
    const interval=Math.min(30,Math.max(2,Number(settings['studio:design:seconds'])||3))*1000;
    let step=0,timer;const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const section=document.getElementById('gallery');
    const toggle=document.createElement('button');toggle.type='button';toggle.className='rotation-toggle';
    section.querySelector('.gallery-grid').after(toggle);
    let paused=reduce.matches||settings['studio:design:autoplay']==='off',visible=true;
    function update(){
      clearInterval(timer);toggle.textContent=paused?'Play gallery covers':'Pause gallery covers';
      if(paused||!visible||document.hidden)return;
      timer=setInterval(()=>{
        const idx=step%tiles.length, deck=decks[idx], frame=Math.floor(step/tiles.length);step++;
        if(!deck.length)return;
        const url=deck[(frame+idx)%deck.length],img=new Image();
        img.onload=()=>{if(paused||!visible||document.hidden)return;
          const layer=document.createElement('span');layer.className='rotating-cover';layer.setAttribute('aria-hidden','true');
          layer.style.backgroundImage='url('+JSON.stringify(url)+')';tiles[idx].prepend(layer);
          requestAnimationFrame(()=>requestAnimationFrame(()=>layer.classList.add('visible')));
          setTimeout(()=>{for(const old of tiles[idx].querySelectorAll('.rotating-cover'))if(old!==tiles[idx].querySelector('.rotating-cover'))old.remove()},850);
        };img.src=url;
      },interval);
    }
    toggle.onclick=()=>{paused=!paused;update()};reduce.addEventListener('change',()=>{paused=reduce.matches;update()});
    document.addEventListener('visibilitychange',update);
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update()}).observe(section);
    update();
  }
  rotate();
})();
