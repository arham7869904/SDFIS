(async()=>{
  try{await window.sdfStudio.galleryData()}catch(e){console.warn('Using packaged albums.',e.message)}
  const script=document.createElement('script');script.src='event-gallery.js';
  script.onload=()=>{const updates=document.createElement('script');updates.src='collection-updates.js';document.body.append(updates)};
  document.body.append(script);
})();
