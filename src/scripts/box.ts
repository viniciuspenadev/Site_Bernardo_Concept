import { whatsappLink } from '../data/site';
const form = document.querySelector<HTMLFormElement>('[data-box-form]');
const quote = document.querySelector<HTMLAnchorElement>('[data-box-quote]');
if (form && quote) {
  function updateQuote() {
    const fields = new FormData(form!);
    const city = String(fields.get('cidade') || '').trim();
    quote!.href = whatsappLink(`Olá! Vim pela página de box para banheiro da Bernardo Tecnoglass.\nMeu projeto: ${fields.get('momento')}.\nAbertura: ${fields.get('abertura')}.${city ? `\nCidade: ${city}.` : ''}\nGostaria de conversar sobre as opções e pedir um orçamento.`);
  }
  form.addEventListener('input', updateQuote);
  form.addEventListener('change', updateQuote);
  // Enter in the city field must not submit data into the page URL.
  form.addEventListener('submit', event => { event.preventDefault(); updateQuote(); quote.focus(); });
  updateQuote();
}
