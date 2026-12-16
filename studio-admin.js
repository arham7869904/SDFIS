(() => {
 const pages={'index.html':'Home','about-us.html':'About SDF','team-members.html':'Team members','raqsa-dance-society.html':'Raqsa','event-gallery.html':'Gallery viewer'};
 const albums={...window.sdfEventAlbums,...window.sdfCollections};
 const panel=document.createElement('section');panel.id='studio-work';panel.hidden=true;$('dashboard').after(panel);
 let generation=0;
 function node(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
 function button(text,fn,cls){const e=node('button',text,cls);e.type='button';e.onclick=fn;return e}
 function choice(values){const s=node('select');for(const [key,label] of Object.entries(values)){const opt=node('option',label);opt.value=key;s.append(opt)}return s}
 function field(text,input,parent){const l=node('label',text);l.append(input);parent.append(l);return input}
 function input(value='',type='text'){const i=node('input');i.type=type;i.value=value;return i}
 function bar(parent){const e=node('div','','studio-actions');parent.append(e);return e}
 function fail(e){notice(e?.message||'Could not save. Please retry.',true)}
 function action(text,fn,parent){const b=button(text,async()=>{b.disabled=true;try{await fn()}catch(e){fail(e)}finally{b.disabled=false}});parent.append(b);return b}
 async function upload(f){
  const path='studio/'+crypto.randomUUID()+'-'+f.name.replace(/[^a-z0-9._-]/gi,'_');
  const {error}=await db.storage.from('site-media').upload(path,f,{contentType:f.type});
  if(error)throw error;return db.storage.from('site-media').getPublicUrl(path).data.publicUrl;
 }
 function mediaField(label,value,accept,parent){
  const i=field(label,input(value),parent),pick=field('Or upload a file',input('','file'),parent);pick.accept=accept;
  pick.onchange=async()=>{if(!pick.files[0])return;const saves=parent.querySelectorAll('button');saves.forEach(b=>b.disabled=true);
   try{i.value=await upload(pick.files[0]);i.dispatchEvent(new Event('input'));notice('File uploaded. Save to publish.')}catch(e){fail(e)}finally{saves.forEach(b=>b.disabled=false)}};
  return i;
 }
 function pickNav(text,fn){const b=button(text,()=>{generation++;section=null;dashboardRun++;for(const el of [$('dashboard'),$('editor'),$('media-manager')])if(el)el.hidden=true;panel.hidden=false;panel.replaceChildren();notice('');$('page-title').textContent=text;nav.querySelectorAll('button').forEach(el=>el.classList.toggle('active',el===b));fn().catch(fail)});nav.insertBefore(b,nav.children[1]);return b}
 document.addEventListener('studio-leave',()=>{generation++;panel.hidden=true});
 nav.addEventListener('click',e=>{if(e.target.tagName==='BUTTON' && e.target!==pageNav&&e.target!==albumNav&&e.target!==settingsNav){generation++;panel.hidden=true}});
 async function pageEditor(){
  const token=generation;const filters=node('div','','studio-filters'),list=node('div','','studio-field-list'),editor=node('div','','studio-box studio-edit');
  const page=field('Page',choice(pages),filters),group=field('Section',choice({} ),filters),search=field('Find existing content',input('','search'),filters);
  const stage=node('details');stage.append(node('summary','Pick content on the page'));const frame=node('iframe','','studio-preview');frame.title='Select content to edit';stage.append(frame);
  panel.append(filters,stage,list,editor);editor.hidden=true;
  const [saved,legacy]=await Promise.all([sdfStudio.read('studio:page:'),sdfStudio.read('text:')]);if(token!==generation)return;
  Object.assign(saved,legacy);let fields=[];
  function edit(f){
    editor.hidden=false;editor.replaceChildren(node('h2',f.label),node('p',f.context));
    const current=saved[f.key]??f.value;
    const i=['src','poster'].includes(f.prop)?mediaField(f.label,current,f.label==='Video'?'video/*':'image/*',editor):field(f.label,document.createElement(f.prop==='href'?'input':'textarea'),editor);i.value=current;
    action('Save to website',async()=>{
     if(['href','src','poster'].includes(f.prop)&&!sdfStudio.resource(i.value,f.prop==='href'))throw Error('Use an HTTPS address or an existing site link.');
     await sdfStudio.save(f.key,i.value);saved[f.key]=i.value;notice('Published to '+pages[page.value]+'.');draw();if(stage.open)frame.src=page.value;
    },bar(editor));editor.scrollIntoView({block:'nearest'});i.focus();
  }
  function draw(){list.replaceChildren();const q=search.value.trim().toLowerCase();
   const hits=fields.filter(f=>(!group.value||f.group===group.value)&&[f.context,f.label,saved[f.key]??f.value].join(' ').toLowerCase().includes(q));
   for(const f of hits){const b=button((saved[f.key]??f.value).slice(0,95),()=>edit(f));b.prepend(node('small',f.group+' · '+f.label));list.append(b)}
   if(!hits.length)list.append(node('p','No matching content. Try another section or search.'));
  }
  function load(){fields=studioFields[page.value];group.replaceChildren(new Option('All sections',''));for(const g of new Set(fields.map(f=>f.group)))group.add(new Option(g,g));editor.hidden=true;search.value='';draw();if(stage.open)frame.src=page.value}
  stage.ontoggle=()=>{if(stage.open)frame.src=page.value};frame.onload=()=>{try{frame.contentDocument.addEventListener('click',e=>{
    e.preventDefault();e.stopImmediatePropagation();const el=e.target.closest('[data-studio]');if(!el)return;
    const found=fields.filter(f=>f.node===el.dataset.studio);if(found.length){group.value=found[0].group;search.value='';draw();edit(found[0])}
   },true)}catch{stage.firstChild.textContent='Use the list below, or open the site on localhost for visual selection.'}};
  page.onchange=load;group.onchange=draw;search.oninput=draw;load();
 }
 async function albumEditor(){
  const token=generation;
  const values=await sdfStudio.read('studio:album:');if(token!==generation)return;sdfStudio.addAlbums(values);Object.assign(albums,window.sdfEventAlbums);
  const filters=node('div','','studio-filters'),select=field('Choose an album',choice(Object.fromEntries(Object.keys(albums).map(k=>[k,k==='Cultura'?'Culturaa':k]))),filters);
  const tools=bar(panel),grid=node('div','','studio-grid'),box=node('div','','studio-box studio-edit');box.hidden=true;panel.prepend(filters);panel.append(box,grid);
  function key(id){return 'studio:album:'+select.value+':'+id}
  async function persist(k,v){await sdfStudio.save(k,JSON.stringify(v));values[k]=JSON.stringify(v);box.hidden=true;notice('Gallery changes published.');draw()}
  function edit(item,isNew=false){
   const album=select.value,k=key(item.id);box.hidden=false;box.replaceChildren(node('h2',isNew?'Add to '+album:'Edit gallery item'));
   const pic=node('img','','preview');if(item.image){pic.src=item.image;box.append(pic)}
   const cover=mediaField('Photo or video cover',item.image||'','image/*',box),clip=mediaField('Video (optional)',item.video||'','video/*',box);
   const caption=field('Caption',input(item.caption||''),box),order=field('Position in album',input(item.order||1,'number'),box);order.min=1;
   const actions=bar(box);action('Save to album',async()=>{
    if(!sdfStudio.resource(cover.value)||(clip.value&&!sdfStudio.resource(clip.value)))throw Error('Choose a photo or cover. Use a valid media link for video.');
    await persist(k,{image:cover.value,thumb:cover.value===item.image?item.thumb:cover.value,video:clip.value,caption:caption.value,order:Number(order.value)||1});
   },actions);
   if(!isNew)action('Remove from this album',async()=>{if(confirm('Remove this item from '+album+'?'))await persist(k,{hidden:true})},actions);
   actions.append(button('Cancel',()=>box.hidden=true));box.scrollIntoView({block:'nearest'});
  }
  function draw(){grid.replaceChildren();const items=sdfStudio.merge(albums[select.value],select.value,values);
   for(const it of items){const b=button('',()=>edit(it),'studio-thumb'),im=node('img');im.src=it.thumb;im.alt='';im.loading='lazy';b.append(im,node('span',it.caption||((it.video?'Video':'Photo')+' · '+it.order)));grid.append(b)}
   if(!items.length)grid.append(node('p','This album is empty. Add its first photo or video.'));
  }
  tools.append(button('Add photo or video',()=>edit({id:'added-'+crypto.randomUUID(),order:sdfStudio.merge(albums[select.value],select.value,values).length+1},true)));
  tools.append(button('Album settings',()=>{
   const name=select.value,k=key('@settings');const current=JSON.parse(values[k]||'{}');
   box.hidden=false;box.replaceChildren(node('h2',name+' settings'));const cover=mediaField('Event card cover',current.cover||window.sdfAlbumCovers[name]||albums[name].items[0]?.image||'','image/*',box);
   const title=field('Album title',input(current.title||(name==='Cultura'?'Culturaa':name)),box);
   const links=field('Full album links on Google Drive (one per line)',node('textarea'),box);links.value=(current.sources||albums[name].sources||[]).map(id=>'https://drive.google.com/drive/folders/'+id).join('\n');
   action('Publish album settings',async()=>{const sources=links.value.split(/\s+/).filter(Boolean).map(v=>v.match(/^https:\/\/drive\.google\.com\/drive\/folders\/([\w-]+)(?:[?#].*)?$/)?.[1]);if(!sdfStudio.resource(cover.value)||sources.some(x=>!x))throw Error('Check the cover and Drive folder links.');await persist(k,{...current,cover:cover.value,sources,title:title.value.trim()||name})},bar(box));
  }));
  tools.append(button('Create event album',()=>{
   box.hidden=false;box.replaceChildren(node('h2','Create an event album'));
   const title=field('Event name',input(),box);
   const cover=mediaField('Cover photo','','image/*',box);
   action('Create album',async()=>{
    const name=title.value.trim();
    if(!name||name.includes(':')||name in albums||!sdfStudio.resource(cover.value))throw Error('Enter a new event name and choose a cover.');
    const k='studio:album:'+name+':@settings',meta={custom:true,title:name,cover:cover.value,sources:[]};
    await sdfStudio.save(k,JSON.stringify(meta));values[k]=JSON.stringify(meta);sdfStudio.addAlbums(values);
    albums[name]=window.sdfEventAlbums[name];select.add(new Option(name,name));select.value=name;box.hidden=true;draw();notice('Album created. Add its first photo or video.');
   },bar(box));
  }));
  select.onchange=()=>{box.hidden=true;draw()};draw();
 }
 async function settingsEditor(){
  const token=generation;
  const [design,overrides]=await Promise.all([sdfStudio.read('studio:design:'),sdfStudio.read('studio:day:')]);if(generation!==token)return;
  const theme=node('div','','studio-box');theme.append(node('h2','Colors and gallery motion'));panel.append(theme);
  const options={};
  for(const [key,title,def] of [['plum','Purple','#45216e'],['gold','Gold','#eac867'],['cream','Page background','#fcfaf7']])
   options[key]=field(title,input(design['studio:design:'+key]||def,'color'),theme);
  options.autoplay=field('Automatic gallery covers',choice({on:'Play automatically',off:'Start paused'}),theme);
  options.autoplay.value=design['studio:design:autoplay']||'on';
  options.seconds=field('Seconds between cover changes',input(design['studio:design:seconds']||3,'number'),theme);
  action('Publish appearance',async()=>{if(+options.seconds.value<2||+options.seconds.value>30)throw Error('Choose 2–30 seconds.');
   const changes=Object.entries(options).map(([key,i])=>({key:'studio:design:'+key,value:i.value}));
   const {error}=await db.from('site_content').upsert(changes,{onConflict:'key'});if(error)throw error;notice('Appearance published.');
  },bar(theme));
  const days={...window.sdfMedicalDays};for(const [k,raw] of Object.entries(overrides)){const d=k.slice(-5),v=JSON.parse(raw);if(v)days[d]=v;else delete days[d]}
  const cal=node('div','','studio-box');cal.append(node('h2','Annual medical days'));panel.append(cal);
  const pick=choice({});field('Choose an observance',pick,cal);
  const date=field('Month and day (MM-DD)',input(),cal),name=field('Name',input(),cal),detail=field('Description',node('textarea'),cal);
  function loadDay(){const row=days[pick.value]||['',''];date.value=pick.value;date.readOnly=!!pick.value;name.value=row[0];detail.value=row[1]}
  function list(){pick.replaceChildren(new Option('Add a medical day',''));for(const [k,v] of Object.entries(days).sort())pick.add(new Option(k+' · '+v[0],k));loadDay()}
  pick.onchange=loadDay;list();
  action('Save medical day',async()=>{const d=date.value.trim(),v=[name.value.trim(),detail.value];const parsed=new Date('2024-'+d+'T12:00:00Z');
   if(!/^\d\d-\d\d$/.test(d)||!Number.isFinite(+parsed)||parsed.toISOString().slice(5,10)!==d||!v[0])throw Error('Enter a valid month-day and a name.');
   await sdfStudio.save('studio:day:'+d,JSON.stringify(v));days[d]=v;list();pick.value=d;loadDay();notice('Medical day published.');
  },bar(cal));
  action('Remove selected day',async()=>{if(!pick.value||!confirm('Remove this annual observance?'))return;await sdfStudio.save('studio:day:'+pick.value,'null');delete days[pick.value];list();notice('Medical day removed.')},bar(cal));
 }
 const settingsNav=pickNav('Design & calendar',settingsEditor);
 const albumNav=pickNav('Photo & video albums',albumEditor),pageNav=pickNav('Edit a page',pageEditor);
 function home(){const dashboard=$('dashboard'),p=dashboard.querySelector('p');if(!p)return;
  const hero=node('div','','studio-hero'),copy=node('div');copy.append(node('h2','Edit your website'),node('p','Choose a page, find a photo, or update an upcoming event.'));hero.append(copy);p.replaceWith(hero);
  const actions=node('div','','studio-shortcuts');
  const tasks=[
   ['Edit a page','Text, photos and links','induction-ofest/025',()=>pageNav.click()],
   ['Manage albums','Photos, videos and covers','cultura/015',()=>albumNav.click()],
   ['Update events','Dates, venues and posters','debate/001',()=>nav.querySelector('[data-section="events"]').click()],
   ['Edit team members','People, roles and profiles','ignis/002',()=>nav.querySelector('[data-section="team_members"]').click()]
  ];
  for(const [title,hint,photo,open] of tasks){
   const link=button('',open),img=node('img');img.src='assets/event-albums/'+photo+'.webp';img.alt='';
   link.append(img,node('strong',title),node('small',hint));actions.append(link);
  }
  hero.after(actions);actions.after(node('h2','Content sections'));

 }
 window.studioHome=home;if(!$('app').hidden)home();
})();
