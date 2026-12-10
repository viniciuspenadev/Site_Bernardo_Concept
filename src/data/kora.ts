// Formulários do Kora no site (Kora → Formulários → aba Publicar → "No seu site"). O Kora grava
// o pedido e chama a pessoa no WhatsApp. Site autorizado nos dois: bernardotecnoglass.com.br.
// Código vazio = a página volta ao formulário próprio dela, sem mexer em mais nada.
// Para uma build de teste, PUBLIC_KORA_URL, PUBLIC_KORA_FORM_SACADAS e PUBLIC_KORA_FORM_BOX
// sobrescrevem (build args).
export const kora = {
  url: import.meta.env.PUBLIC_KORA_URL || 'https://kora.bluedigitalhub.com.br',
  // Topo da página de sacadas: "Lead - Envidraçamento de Sacada" (vazio = QuoteWizard antigo).
  formSacadas: import.meta.env.PUBLIC_KORA_FORM_SACADAS || '87e93tki86xzmrebiv8k',
  // Página de box, seção "Seu banheiro": "Orçamento box" (10/12/2026; vazio = as 3 perguntas que
  // só abrem o WhatsApp). As 3 perguntas ficam por baixo e aparecem se o formulário não abrir.
  formBox: import.meta.env.PUBLIC_KORA_FORM_BOX || '5bsao8hhhotjgic8ybey',
  // Rastreamento de anúncios do Kora (30/11/2026): guarda o clique do Google Ads e, para quem veio
  // de anúncio, troca o botão de WhatsApp pelo link rastreado do Kora DEPOIS que a conversão do
  // site (ConversionEvents) já contou. Não mostra nada na tela (o chat do Kora está desligado).
  // Ligar/desligar de verdade é no Kora (Marketing → Google Ads); vazio aqui tira o script do site.
  trackingSlug: import.meta.env.PUBLIC_KORA_TRACKING_SLUG ?? 'bernardo-tecnoglass',
} as const;
