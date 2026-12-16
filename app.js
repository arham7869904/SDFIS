const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('.site-nav');
menuButton?.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();

const answers = {
  'how can i join sdf is?': 'When the admin system is live, the Join SDF IS page will show the current casting or volunteer option. Until then, message SDF IS through its official Instagram, Telegram or email.',
  'how do i join?': 'When the admin system is live, the Join SDF IS page will show the current casting or volunteer option. Until then, message SDF IS through its official Instagram, Telegram or email.',
  'what does sdf is do?': 'SDF IS brings international students together through cultural, music, dance, sports, orientation, academic and social activities at KazNMU.',
  'how can i contact sdf is?': 'You can contact SDF IS at sdfworkit@gmail.com, through the official Instagram account, or through Telegram. The secure website contact form will be enabled with the admin system.',
  'how do i contact sdf?': 'You can contact SDF IS at sdfworkit@gmail.com, through the official Instagram account, or through Telegram. The secure website contact form will be enabled with the admin system.'
};
const chat = document.getElementById('assistant-chat');
const input = document.getElementById('assistant-input');
function reply(question) {
  const clean = question.trim();
  if (!clean) return;
  const user = document.createElement('div');
  user.className = 'user-message';
  user.textContent = clean;
  chat.append(user);
  const response = document.createElement('div');
  response.className = 'bot-message';
  response.textContent = answers[clean.toLowerCase()] || 'That answer has not been added yet. Please check the FAQs below or contact SDF IS through the official channels.';
  chat.append(response);
  chat.scrollTop = chat.scrollHeight;
  input.value = '';
}
document.getElementById('assistant-form')?.addEventListener('submit', (event) => { event.preventDefault(); reply(input.value); });
document.querySelectorAll('[data-question]').forEach((button) => button.addEventListener('click', () => reply(button.dataset.question)));
