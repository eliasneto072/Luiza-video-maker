/**
 * Conteúdo do site.
 *
 * Centraliza textos e dados editáveis em um só lugar, separando conteúdo
 * de apresentação. Quando a Luiza quiser trocar um número, um serviço ou
 * um depoimento, a mudança acontece aqui.
 *
 * Portfólio e depoimentos poderão, mais adiante, vir da API (o backend
 * já os suporta). Por ora, ficam definidos aqui.
 */

export const contact = {
  whatsapp: '5583991630516',
  whatsappDisplay: '(83) 9163-0516',
  instagramMain: 'luizavideomakerr.jp',
  instagramSecondary: 'fotosporluizavideomaker',
  location: 'João Pessoa — PB',
  schedule: 'Seg a Sáb',
};

export const stats = [
  { value: '137+', label: 'Projetos' },
  { value: '6', label: 'Nichos' },
  { value: '2.1k', label: 'Seguidores' },
];

export const services = [
  {
    title: 'Casamentos',
    desc: 'Do "sim" ao último brinde — o filme que eterniza o dia mais importante.',
  },
  {
    title: 'Imobiliário',
    desc: 'Vídeos que valorizam o imóvel e aceleram a venda.',
  },
  {
    title: 'Conteúdo para marcas',
    desc: 'Reels e social media que fazem a marca crescer nas redes.',
  },
  {
    title: 'Formaturas',
    desc: 'A conquista de anos registrada com emoção cinematográfica.',
  },
  {
    title: 'Ensaios & Pets',
    desc: 'Momentos pessoais capturados com um olhar autoral.',
  },
];

export const testimonials = [
  {
    author: 'Marina & João',
    role: 'Casamento',
    content:
      'A Luiza eternizou o nosso dia de um jeito que nem sabíamos ser possível. Choramos vendo o filme.',
  },
  {
    author: 'Carlos M.',
    role: 'Imobiliária',
    content:
      'Profissionalismo do início ao fim. O vídeo do imóvel vendeu mais rápido do que esperávamos.',
  },
  {
    author: 'Pet & Cia',
    role: 'Petshop parceiro',
    content:
      'Conteúdo impecável e criativo. Nossa marca cresceu muito nas redes depois dos reels dela.',
  },
];

/** Link do WhatsApp já formatado com mensagem inicial. */
export const whatsappLink = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(
  'Oi Luiza! Vi seu site e gostaria de conversar sobre um projeto.',
)}`;
