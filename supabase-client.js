try {
 window.sdfClient = window.supabase.createClient(window.SDF_SUPABASE_URL,window.SDF_SUPABASE_KEY);
} catch (error) {
 window.sdfClient = null;
 console.warn('Website connection could not be initialized.',error.message);
}
