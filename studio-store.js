(() => {
  const table=()=>window.sdfClient.from('site_content');
  async function read(prefix, signal) {
    const values={};
    for(let offset=0;;offset+=500) {
      let q=table().select('key,value').like('key',prefix+'%').order('key').range(offset,offset+499);
      if(signal) q=q.abortSignal(signal);
      const {data,error}=await q;
      if(error) throw error;
      for(const row of data||[]) values[row.key]=row.value;
      if(!data || data.length<500) return values;
    }
  }
  async function save(key,value){
    const {error}=await table().upsert({key,value},{onConflict:'key'});
    if(error) throw error;
  }
  function resource(value,link=false){
    return typeof value==='string' && (/^https?:\/\//i.test(value) || /^assets\/[\w./%-]+$/.test(value) ||
      (link && /^(?:#|\?|mailto:|tel:|[\w-]+\.html(?:$|[?#]))/i.test(value)));
  }
  function merge(album,name,values){
    const map=new Map(album.items.map((item,i)=>[item.id,{...item,order:i+1}]));
    const prefix='studio:album:'+name+':';
    for(const [key,value] of Object.entries(values)){
      if(!key.startsWith(prefix) || key===prefix+'@settings')continue;
      const id=key.slice(prefix.length);let patch;
      try{patch=JSON.parse(value)}catch{continue}
      if(patch.hidden){map.delete(id);continue}
      const item={...map.get(id),id};
      for(const k of ['image','video','thumb','original']) {
        if(resource(patch[k]))item[k]=patch[k];else if(k==='video' && patch[k]==='')delete item.video;
      }
      if(typeof patch.caption==='string')item.caption=patch.caption;
      if(Number.isFinite(patch.order))item.order=patch.order;
      if(item.image){item.thumb ||= item.image;map.set(id,item)}
    }
    return [...map.values()].sort((a,b)=>a.order-b.order);
  }
  function addAlbums(values){
    for(const [k,v] of Object.entries(values)){
      if(!k.endsWith(':@settings'))continue;
      const name=k.slice('studio:album:'.length,-':@settings'.length);
      if(!name || name in window.sdfEventAlbums || name in window.sdfCollections)continue;
      const meta=JSON.parse(v);
      if(meta.custom){window.sdfEventAlbums[name]={items:[],sources:[]};window.sdfAlbumCovers[name]=meta.cover}
    }
  }
  async function galleryData(){
    const values=await read('studio:album:',AbortSignal.timeout(8000));
    addAlbums(values);
    for(const [name,album] of Object.entries({...window.sdfEventAlbums,...window.sdfCollections})){
      album.items=merge(album,name,values);
      const raw=values["studio:album:"+name+":@settings"];if(!raw)continue;
      const settings=JSON.parse(raw);if(resource(settings.cover))window.sdfAlbumCovers[name]=settings.cover;
      if(settings.title)album.title=settings.title;
      if(Array.isArray(settings.sources))album.sources=settings.sources.filter(x=>/^[\w-]+$/.test(x));
    }
  }
  window.sdfStudio={read,save,merge,resource,galleryData,addAlbums};
})();
