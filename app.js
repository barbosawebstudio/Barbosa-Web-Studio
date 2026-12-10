import { calculateQuote } from './quote.mjs';
import { loadPublished, readDraft, downloadFile } from './content.mjs?v=20261210-11';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const buttons = [...document.querySelectorAll('[data-filter]')];
let projects = [...document.querySelectorAll('[data-category]')];
let activeFilter='all';
const results = document.querySelector('#results');

function applyFilter(filter) {
  activeFilter=filter;
  buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === filter)));
  let visible = 0;
  projects.forEach(project => {
    project.hidden = filter !== 'all' && project.dataset.category !== filter;
    if (!project.hidden) visible += 1;
  });
  results.textContent = 'Showing ' + visible + ' project' + (visible === 1 ? '' : 's');
}
buttons.forEach(button=>button.addEventListener('click',()=>applyFilter(button.dataset.filter)));

const quoteForm = document.querySelector('#quote-form');
const pages = document.querySelector('#pages');
const upfront = document.querySelector('#upfront');
const monthly = document.querySelector('#monthly');
const useQuote = document.querySelector('#use-quote');
const downloadQuote = document.querySelector('#download-quote');
const contact = document.querySelector('#contact-form');
const message = document.querySelector('#message');
const contactStatus = document.querySelector('#contact-status');
let lastEstimate = '';

function currentSelection() {
  const data = new FormData(quoteForm);
  return { plan: data.get('plan'), pages: pages.valueAsNumber, ordering: data.has('ordering'), commerce: data.has('commerce'), logo: data.has('logo') };
}

function updateQuote() {
  if (!pages.validity.valid) {
    upfront.textContent = 'Invalid page count';
    monthly.textContent = '—';
    useQuote.disabled = true;
    downloadQuote.disabled = true;
    return;
  }
  const quote = calculateQuote(currentSelection());
  upfront.textContent = money.format(quote.upfront);
  monthly.textContent = money.format(quote.monthly) + '/mo';
  useQuote.disabled = false;
  downloadQuote.disabled = false;
}
quoteForm.addEventListener('input', updateQuote);
quoteForm.addEventListener('change', updateQuote);
quoteForm.addEventListener('submit', event => event.preventDefault());
updateQuote();

useQuote.addEventListener('click', () => {
  if (!quoteForm.reportValidity()) return;
  const selection = currentSelection();
  const quote = calculateQuote(selection);
  const extras = [selection.pages ? selection.pages + ' additional page(s)' : '', selection.ordering ? 'Online ordering' : '', selection.commerce ? 'E-commerce' : '', selection.logo ? 'Logo design' : ''].filter(Boolean);
  const summary = 'Interested in the ' + selection.plan + ' package.\nAdd-ons: ' + (extras.join(', ') || 'None') + '\nEstimated upfront: ' + money.format(quote.upfront) + '\nEstimated monthly: ' + money.format(quote.monthly) + '/mo.';
  const block = '--- Estimate ---\n' + summary;
  const previous = lastEstimate && message.value.includes(lastEstimate)
    ? message.value.replace(lastEstimate, block)
    : [message.value.trim(), block].filter(Boolean).join('\n\n');
  if (previous.length > message.maxLength) {
    contactStatus.textContent = 'Your project details are too long to add an estimate. Shorten your message and try again.';
    message.focus();
    return;
  }
  message.value = previous;
  lastEstimate = block;
  contactStatus.textContent = 'Estimate added to your project details.';
  message.focus();
});

contact.addEventListener('submit', event => {
  event.preventDefault();
  if (!contact.reportValidity()) return;
  const subject = 'Website project inquiry';
  const body = 'Name: ' + document.querySelector('#name').value + '\nEmail: ' + document.querySelector('#email').value + '\n\n' + message.value;
  const url = 'mailto:barbosawebstudio@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  contactStatus.textContent = 'Opening your email draft. Review and send it from your email app.';
  window.location.href = url;
});

// Enable personal-information fields only after the submit handler is registered.
contact.querySelectorAll('input, textarea, button').forEach(control => { control.disabled = false; });
contactStatus.textContent = 'This opens your email app. No form data is stored or submitted to a server.';

downloadQuote.addEventListener('click',()=>{
  if(!quoteForm.reportValidity())return;
  const selection=currentSelection(), quote=calculateQuote(selection);
  const lines=['BARBOSA WEB STUDIO','Project estimate — indicative, not a contract','Package: '+selection.plan,'Additional pages: '+selection.pages,'Online ordering: '+(selection.ordering?'Yes':'No'),'E-commerce: '+(selection.commerce?'Yes':'No'),'Logo design: '+(selection.logo?'Yes':'No'),'Estimated upfront: '+money.format(quote.upfront),'Estimated monthly care: '+money.format(quote.monthly)+'/mo','Final scope and pricing subject to confirmation.','Contact: barbosawebstudio@gmail.com'];
  downloadFile(lines.join('\n')+'\n','barbosa-web-studio-estimate.txt');
});
function renderProjects(data){
  const grid=document.getElementById('project-grid');
  const fragment=document.createDocumentFragment();
  for(const project of data.projects){
    const article=document.createElement('article');article.className='project';article.dataset.category=project.category;
    const preview=document.createElement('div');preview.className='preview p'+project.theme;preview.setAttribute('aria-hidden','true');
    const label=document.createElement('span');label.textContent=project.brand;
    const headline=document.createElement('b');headline.textContent=project.headline;
    preview.append(label,headline,document.createElement('i'));
    const body=document.createElement('div');body.className='project-body';
    for(const [tag,cls,value] of [['span','tag',project.sector],['h3','',project.title],['p','',project.description]]){
      const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=value;body.append(el);
    }
    if(project.status){
      const status=document.createElement('p');status.className='project-status';
      status.textContent=project.status==='in-development'?'In development':'Website deployment pending verification';
      body.append(status);
    }
    const target=project.liveUrl||project.repoUrl;
    if(target){
      const link=document.createElement('a');link.className='project-link';link.href=target;
      link.textContent=project.liveUrl?'View live website ↗':'View source on GitHub ↗';
      link.setAttribute('aria-label','View '+project.title+(project.liveUrl?' live website':' source code'));
      article.classList.add('has-link');body.append(link);
    }else if(!project.status){
      const note=document.createElement('p');note.className='project-link note';note.textContent='Live link not available';body.append(note);
    }
    article.append(preview,body);fragment.append(article);
  }
  grid.replaceChildren(fragment);projects=[...grid.querySelectorAll('[data-category]')];
  for(const button of buttons)button.hidden=button.dataset.filter!=='all'&&!data.projects.some(p=>p.category===button.dataset.filter);
  if(buttons.some(b=>b.dataset.filter===activeFilter&&b.hidden))activeFilter='all';
  applyFilter(activeFilter);
}
async function initializeProjects(){
  try {
    let data=null;
    if(new URLSearchParams(location.search).get('preview')==='1'){
      try{data=readDraft(localStorage);}catch{}
      const banner=document.getElementById('preview-banner');banner.hidden=false;
      if(!data)banner.firstChild.textContent='No valid local draft found. Showing published content. ';
    }
    renderProjects(data||await loadPublished());
  }catch{ /* Preserve original static portfolio if JSON cannot load. */ }
}
initializeProjects();
