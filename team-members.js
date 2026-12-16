document.getElementById('year').textContent = new Date().getFullYear();
const search = document.getElementById('member-search');
const empty = document.getElementById('no-results');
function filterMembers(){
  const query = (search?.value||'').trim().toLocaleLowerCase();
  let shown=0;
  document.querySelectorAll('.leadership-grid .member-card, .core-grid .member-card, .active-grid .member-card').forEach(card=>{
    const match=card.textContent.toLocaleLowerCase().includes(query);
    card.hidden=!match;
    if(match)shown++;
  });
  if(empty)empty.hidden=shown!==0;
}
search?.addEventListener('input',filterMembers);
window.addEventListener('sdf-members-loaded',filterMembers);
