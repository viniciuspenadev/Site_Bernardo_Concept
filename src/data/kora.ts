// Formulário do Kora no topo da página de sacadas (Kora → Formulários → aba Publicar →
// "Na página do site"). O Kora grava o pedido e chama a pessoa no WhatsApp.
// `formSacadas` vazio = o topo volta ao orçamento guiado antigo (QuoteWizard), sem mexer em mais nada.
// Para uma build de teste, PUBLIC_KORA_URL e PUBLIC_KORA_FORM_SACADAS sobrescrevem (build args).
export const kora = {
  url: import.meta.env.PUBLIC_KORA_URL || 'https://kora.bluedigitalhub.com.br',
  // "Orçamento box" da Bernardo no Kora (troca de 10/12/2026; antes: "Lead - Envidraçamento de Sacada", 87e93tki86xzmrebiv8k).
  // Site autorizado no Kora: bernardotecnoglass.com.br.
  formSacadas: import.meta.env.PUBLIC_KORA_FORM_SACADAS || '5bsao8hhhotjgic8ybey',
  // Rastreamento de anúncios do Kora (30/11/2026): guarda o clique do Google Ads e, para quem veio
  // de anúncio, troca o botão de WhatsApp pelo link rastreado do Kora DEPOIS que a conversão do
  // site (ConversionEvents) já contou. Não mostra nada na tela (o chat do Kora está desligado).
  // Ligar/desligar de verdade é no Kora (Marketing → Google Ads); vazio aqui tira o script do site.
  trackingSlug: import.meta.env.PUBLIC_KORA_TRACKING_SLUG ?? 'bernardo-tecnoglass',
} as const;
