(async () => {
  const category = new URLSearchParams(location.search).get('event');
  const collection = window.sdfCollections?.[category];
  if (!collection?.items || !window.supabase || !window.SDF_SUPABASE_KEY) return;
  try {
    const client = window.sdfClient;
    const {data} = await client.from('gallery').select('title,description,image_url')
      .eq('published',true).order('created_at',{ascending:false});
    const seen = new Set(collection.items.map(item => item.image));
    for (const row of data || []) {
      const text = [row.title,row.description].join(' ').toLowerCase();
      if (!text.includes(category.toLowerCase()) || !/^https:\/\//i.test(row.image_url) || seen.has(row.image_url)) continue;
      seen.add(row.image_url);
      collection.items.push({image:row.image_url,thumb:row.image_url,original:row.image_url});
    }
    window.dispatchEvent(new Event('sdf-collection-updates'));
  } catch (error) { console.warn('Additional published gallery photos could not be loaded.',error); }
})();
