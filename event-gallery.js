(() => {
  const $ = id => document.getElementById(id);
  const albums = window.sdfEventAlbums;
  const name = new URLSearchParams(location.search).get('event');
  const collections = window.sdfCollections || {};
  const themed = Object.hasOwn(collections,name);
  const album = themed ? collections[name] : (Object.hasOwn(albums,name) ? albums[name] : null);
  const grid = $('grid'), viewer = $('viewer');
  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function displayName(value) { return albums[value]?.title || collections[value]?.title || (value === 'Cultura' ? 'Culturaa' : value); }
  function thumbnail(item) {
    const img = element('img'); img.src = item.thumb; img.alt = ''; img.loading = 'lazy'; return img;
  }
  if (!album) {
    for (const [key, data] of Object.entries(albums)) {
      const link = element('a', '', 'tile'); link.href = '?event=' + encodeURIComponent(key);
      link.append(thumbnail({thumb:window.sdfAlbumCovers[key]}), element('span', displayName(key), 'cardname')); grid.append(link);
    }
    return;
  }
  const label = displayName(name);
  if (themed) {
    const back = document.querySelector('.crumb a:nth-child(2)');
    back.remove();
    for (const event of new Set(album.items.map(item => item.event))) {
      const link = element('a', displayName(event) + ' album ↗');
      link.href = '?event=' + encodeURIComponent(event);
      $('sources').append(link);
    }
  }
  document.querySelector('h1').textContent = label; document.title = label + ' gallery · SDF IS';
  $('trail').textContent = (themed ? '' : ' / ') + label;
  let items = [], index = 0, currentFilter = 'All';
  function show(i) {
    index = (i + items.length) % items.length;
    const item = items[index], video = Boolean(item.video);
    const media = element(video ? 'video' : 'img');
    if (video) { media.controls = true; media.playsInline = true; media.poster = item.image; media.src = item.video; }
    else { media.src = item.image; media.alt = item.caption || label + ' photo ' + (index + 1); }
    $('stage').replaceChildren(media);
    $('position').textContent = (themed && item.event ? displayName(item.event) : label) + ' · ' + (index+1) + ' / ' + items.length;
    $('original').href = item.original || ('https://drive.google.com/file/d/' + item.id + '/view');
    $('original').hidden = !item.original && item.id.startsWith('added-');
    if(item.caption) $('position').textContent += ' · ' + item.caption;
    if (!viewer.open) viewer.showModal();
  }
  function filter(kind) {
    currentFilter = kind;
    items = album.items.filter(item => kind === 'All' || (item.video ? 'Videos' : 'Photos') === kind);
    grid.replaceChildren(); $('count').textContent = items.length + (kind === 'All' ? ' photos and videos' : ' ' + kind.toLowerCase());
    for (const btn of $('filters').children) btn.setAttribute('aria-pressed',String(btn.textContent === kind));
    items.forEach((item,i) => {
      const btn = element('button','','tile'); btn.setAttribute('aria-label','Open ' + label + (item.video?' video ':' photo ') + (i+1));
      btn.append(thumbnail(item));
      if (item.video) btn.append(element('span','▶','play'),element('span',item.duration ? Math.floor(item.duration/60)+':'+String(item.duration%60).padStart(2,'0') : 'Video','time'));
      btn.onclick = () => show(i); grid.append(btn);
    });
  }
  for (const kind of ['All','Photos','Videos']) {
    const btn = element('button',kind); btn.onclick = () => filter(kind); $('filters').append(btn);
  }
  album.sources.forEach((id,i) => {
    const a = element('a',album.sources.length===1 ? 'View full album on Google Drive ↗' : 'Drive album ' + (i+1) + ' ↗');
    a.href = 'https://drive.google.com/drive/folders/'+id; a.target='_blank'; a.rel='noopener'; $('sources').append(a);
  });
  $('close').onclick=()=>viewer.close(); viewer.onclose=()=>$('stage').replaceChildren();
  $('prev').onclick=()=>show(index-1); $('next').onclick=()=>show(index+1);
  viewer.addEventListener('keydown',e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1);});
  let start=null;
  $('stage').addEventListener('touchstart',e=>{start=e.target.tagName==='IMG'?e.touches[0].clientX:null;},{passive:true});
  $('stage').addEventListener('touchend',e=>{if(start===null)return;const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>55)show(index+(dx<0?1:-1));start=null;});
  if (themed) {
    window.addEventListener('sdf-collection-updates', () => {
      if (viewer.open) viewer.addEventListener('close', () => filter(currentFilter), {once:true});
      else filter(currentFilter);
    });
  }
  filter('All');
})();
