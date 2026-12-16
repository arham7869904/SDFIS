window.sdfLoginError = (err,step='sign-in') => {
 const msg=err?.message||String(err);
 if(/load failed|failed to fetch|network|fetch failed|timeout/i.test(msg))
   return 'The '+(step==='access'?'admin access check':'sign-in request')+' could not reach Supabase. Try the deployed site or localhost, then retry on another connection.';
 return msg;
};
