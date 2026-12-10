import { calculateQuote } from './quote.mjs';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const buttons = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('[data-category]')];
const results = document.querySelector('#results');

buttons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  let visible = 0;
  projects.forEach(project => {
    project.hidden = filter !== 'all' && project.dataset.category !== filter;
    if (!project.hidden) visible += 1;
  });
  results.textContent = 'Showing ' + visible + ' project' + (visible === 1 ? '' : 's');
}));

const quoteForm = document.querySelector('#quote-form');
const pages = document.querySelector('#pages');
const upfront = document.querySelector('#upfront');
const monthly = document.querySelector('#monthly');
const useQuote = document.querySelector('#use-quote');
const contact = document.querySelector('#contact-form');
const message = document.querySelector('#message');

function currentSelection() {
  const data = new FormData(quoteForm);
  return { plan: data.get('plan'), pages: pages.valueAsNumber, ordering: data.has('ordering'), commerce: data.has('commerce'), logo: data.has('logo') };
}

function updateQuote() {
  if (!pages.validity.valid) {
    upfront.textContent = 'Invalid page count';
    monthly.textContent = '—';
    useQuote.disabled = true;
    return;
  }
  const quote = calculateQuote(currentSelection());
  upfront.textContent = money.format(quote.upfront);
  monthly.textContent = money.format(quote.monthly) + '/mo';
  useQuote.disabled = false;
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
  const previous = message.value.split('\n\n--- Estimate ---\n')[0];
  message.value = (previous.trim() ? previous.trim() + '\n\n--- Estimate ---\n' : '--- Estimate ---\n') + summary;
  message.focus();
});

contact.addEventListener('submit', event => {
  event.preventDefault();
  if (!contact.reportValidity()) return;
  const data = new FormData(contact);
  const subject = 'Website project inquiry';
  const body = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') + '\n\n' + data.get('message');
  const url = 'mailto:barbosawebstudio@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  document.querySelector('#contact-status').textContent = 'Opening your email draft. Review and send it from your email app.';
  window.location.href = url;
});
