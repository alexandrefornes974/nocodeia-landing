#!/usr/bin/env node
// Gera as páginas avulsas com o casco comum (_home/casca.mjs), nos três idiomas:
//   - calculadora de WhatsApp: /calculadora-whatsapp/, /en/whatsapp-cost-calculator/, /es/calculadora-whatsapp/
//   - política de privacidade: /privacidade/, /en/privacy/, /es/privacidad/
//   - agência de SEO e GEO: /agencia-de-seo-e-geo/, /en/seo-geo-agency/, /es/agencia-seo-y-geo/
//   - galeria de modelos de site (só PT): /modelos/ (os modelos ficam em site/modelos/<slug>/, estáticos)
//   - página de erro: /404.html, /en/404.html, /es/404.html (o Cloudflare Pages usa o 404.html mais próximo da pasta)
// O conteúdo fica em _paginas/<página>/<idioma>.html; este script só monta a página em volta.
//
// Uso (na pasta site):  node _paginas/build.mjs [--check]

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { pagina, chamada, esc, empresa, textos, linkWhatsapp, urlAgencia, ICONE_ZAP, BASE_URL, IDIOMAS } from '../_home/casca.mjs';
import { MODELOS } from '../_home/modelos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const SITE = join(AQUI, '..');
const CHECK = process.argv.includes('--check');
const Calc = createRequire(import.meta.url)(join(SITE, 'calculadora-whatsapp', 'calculadora.js'));
const LS = ['pt', 'en', 'es'];
const frag = (p, l) => readFileSync(join(AQUI, p, `${l}.html`), 'utf8');
const gravados = [];
function gravar(rel, html) {
  const h1 = (html.replace(/<script[\s\S]*?<\/script>/g, '').match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) throw new Error(`${rel}: ${h1} <h1> (precisa ser 1)`);
  if (!CHECK) { const f = join(SITE, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); }
  gravados.push(rel);
  console.log(`${CHECK ? 'ok (check)' : 'gravado'}: ${rel} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
}
const inicio = l => `${IDIOMAS[l].base}/`;
const breadcrumb = (l, nome, url) => ({ '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: { pt: 'Início', en: 'Home', es: 'Inicio' }[l], item: `${BASE_URL}${inicio(l)}` },
  { '@type': 'ListItem', position: 2, name: nome, item: `${BASE_URL}${url}` },
] });

// ---------- calculadora ----------
const CALC = {
  pt: {
    url: '/calculadora-whatsapp/', h1: 'Calculadora de mensagens do WhatsApp (API oficial)',
    titulo: 'Preço das mensagens do WhatsApp: calculadora 2026 | Nocodeia',
    descricao: 'Calcule quanto a Meta cobra por mensagem na API oficial do WhatsApp, com as tarifas do Brasil, e veja quanto o chat do site evita dessa tarifa.',
    volta: ['/blog/como-criar-um-agente-de-ia-para-whatsapp/', '← Voltar ao post: como criar um agente de IA para WhatsApp'],
    so: 'Qualquer (navegador)', requer: 'Requer JavaScript para recalcular',
  },
  en: {
    url: '/en/whatsapp-cost-calculator/', h1: 'WhatsApp message cost calculator (official API)',
    titulo: 'WhatsApp Message Cost Calculator | Nocodeia',
    descricao: 'Estimate what Meta charges per message on the official WhatsApp API using its Brazil rates, and see how much a website chat saves you in message fees.',
    volta: ['/en/blog/how-to-create-an-ai-agent-for-whatsapp/', '← Back to the article: how to create an AI agent for WhatsApp'],
    so: 'Any (web browser)', requer: 'Requires JavaScript to recalculate',
  },
  es: {
    url: '/es/calculadora-whatsapp/', h1: 'Calculadora de mensajes de WhatsApp (API oficial)',
    titulo: 'Calculadora de mensajes de WhatsApp | Nocodeia',
    descricao: 'Calcula cuánto cobra Meta por mensaje en la API oficial de WhatsApp con las tarifas de Brasil y mira cuánto evita el chat del sitio en esa tarifa.',
    volta: ['/es/blog/crear-agente-de-ia-para-whatsapp/', '← Volver al artículo: cómo crear un agente de IA para WhatsApp'],
    so: 'Cualquiera (navegador)', requer: 'Requiere JavaScript para recalcular',
  },
};
const altCalc = Object.fromEntries(LS.map(l => [l, CALC[l].url]));
const exemplo = l => Calc.renderResultado(Calc.calcular(Calc.EXEMPLO), l);
for (const l of LS) {
  const C = CALC[l];
  let corpo = frag('calculadora', l).replace('<!--nc-pre--><!--/nc-pre-->', `<!--nc-pre-->${exemplo(l)}<!--/nc-pre-->`);
  if (!corpo.includes('R$')) throw new Error(`calculadora/${l}: resultado do exemplo não entrou`);
  const ld = { '@context': 'https://schema.org', '@graph': [
    {
      '@type': 'WebApplication', '@id': `${BASE_URL}${C.url}#app`, name: C.h1, description: C.descricao, url: `${BASE_URL}${C.url}`,
      inLanguage: IDIOMAS[l].html, applicationCategory: 'BusinessApplication', operatingSystem: C.so, browserRequirements: C.requer,
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
      publisher: { '@type': 'Organization', '@id': `${BASE_URL}/#empresa`, name: 'Nocodeia', logo: { '@type': 'ImageObject', url: `${BASE_URL}/assets/icon.png` } },
    },
    breadcrumb(l, C.h1, C.url),
  ] };
  gravar(join(C.url.slice(1), 'index.html'), pagina({
    l, titulo: C.titulo, descricao: C.descricao, canonico: C.url, alternativos: altCalc, idiomas: altCalc,
    imagem: '/assets/og-image.png', tipoOg: 'website', ld,
    preload: '<link rel="stylesheet" href="/calculadora-whatsapp/calculadora.css">\n',
    corpo: `<div class="wrap pagina-larga">
<div class="trilha"><a class="volta" href="${C.volta[0]}">${esc(C.volta[1])}</a></div>
<h1>${esc(C.h1)}</h1>
${corpo}
${chamada(l, 'agentes', 'calculadora')}
</div>`,
    scriptExtra: '\n<script src="/calculadora-whatsapp/calculadora.js" defer></script>',
  }));
}

// ---------- privacidade ----------
const PRIV = {
  pt: { url: '/privacidade/', titulo: 'Política de Privacidade | Nocodeia', volta: '← Voltar ao início', descricao: 'Como o site da Nocodeia trata seus dados: formulário, cookies, Google Analytics, Clarity, Better Stack, Meta e LinkedIn, prazos e seus direitos pela LGPD.' },
  en: { url: '/en/privacy/', titulo: 'Privacy Policy | Nocodeia', volta: '← Back to home', descricao: 'How nocodeiaww.com handles visitor data: contact form, cookies, Google Analytics, Microsoft Clarity, Better Stack, Meta Pixel and LinkedIn Insight Tag.' },
  es: { url: '/es/privacidad/', titulo: 'Política de Privacidad | Nocodeia', volta: '← Volver al inicio', descricao: 'Cómo nocodeiaww.com trata los datos de visitantes: formulario, cookies, Google Analytics, Microsoft Clarity, Better Stack, Meta Pixel y LinkedIn Insight Tag.' },
};
const altPriv = Object.fromEntries(LS.map(l => [l, PRIV[l].url]));
for (const l of LS) {
  const P = PRIV[l];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': `${BASE_URL}${P.url}#pagina`, url: `${BASE_URL}${P.url}`, name: P.titulo.replace(' | Nocodeia', ''), description: P.descricao, inLanguage: IDIOMAS[l].html, isPartOf: { '@id': `${BASE_URL}/#site` }, publisher: { '@type': 'Organization', '@id': `${BASE_URL}/#empresa`, name: 'Nocodeia', url: `${BASE_URL}/` } },
    breadcrumb(l, P.titulo.replace(' | Nocodeia', ''), P.url),
  ] };
  gravar(join(P.url.slice(1), 'index.html'), pagina({
    l, titulo: P.titulo, descricao: P.descricao, canonico: P.url, alternativos: altPriv, idiomas: altPriv,
    imagem: '/assets/og-image.png', tipoOg: 'website', ld,
    corpo: `<div class="wrap"><article>
<div class="trilha"><a class="volta" href="${inicio(l)}">${esc(P.volta)}</a></div>
${frag('privacidade', l)}</article></div>`,
  }));
}

// ---------- modelos de site (só em português) ----------
// Galeria dos modelos com empresas fictícias, em site/modelos/<slug>/ (páginas estáticas, com noindex).
// A galeria em si é indexada; os modelos não (ver _headers). Capas: site/modelos/img/<slug>.jpg (print 1280x800).
// A lista fica em _home/modelos.mjs (a aba "Site" da home também usa).
{
  const url = '/modelos/', l = 'pt';
  const titulo = 'Modelos de site para pequenas empresas | Nocodeia';
  const h1 = 'Modelos de site';
  const descricao = 'Quatro modelos de site que a Nocodeia criou para empresas fictícias: pet shop, pizzaria, cantina e dentista, com reserva e agendamento pelo WhatsApp.';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': `${BASE_URL}${url}#pagina`, url: `${BASE_URL}${url}`, name: h1, description: descricao, inLanguage: IDIOMAS[l].html,
      isPartOf: { '@id': `${BASE_URL}/#site` }, publisher: { '@type': 'Organization', '@id': `${BASE_URL}/#empresa`, name: 'Nocodeia', url: `${BASE_URL}/` },
      mainEntity: { '@type': 'ItemList', itemListElement: MODELOS.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.titulo, url: `${BASE_URL}${url}${m.slug}/` })) } },
    breadcrumb(l, h1, url),
  ] };
  const cartoes = MODELOS.map(m => `<div class="cartao"><img src="/modelos/img/${m.slug}.jpg" width="1280" height="800" alt="Topo do modelo de site ${esc(m.nome)}" loading="lazy" decoding="async"><div class="corpo"><div class="linha"><span class="tag">${esc(m.ramo)}</span><span class="cliente">${esc(m.nome)}</span></div><h2><a href="/modelos/${m.slug}/">${esc(m.titulo)}</a></h2><p>${esc(m.texto)}</p><span class="mais" aria-hidden="true">Ver modelo →</span></div></div>`).join('\n');
  gravar('modelos/index.html', pagina({
    l, titulo, descricao, canonico: url, alternativos: { pt: url }, idiomas: { pt: url, en: '/en/', es: '/es/' },
    imagem: '/modelos/img/atelie-pata-feliz.jpg', tipoOg: 'website', ld, atual: 'modelos',
    cssExtra: '.modelos .grade{grid-template-columns:repeat(auto-fill,minmax(min(26rem,100%),1fr))}.modelos .cartao>img{aspect-ratio:16/10;object-position:top}.modelos .aviso{color:var(--muted);font-size:.92rem;margin:1.5rem 0 0;max-width:46rem}',
    corpo: `<div class="wrap modelos">
<div class="cabeca"><h1>${esc(h1)}</h1><p>Sites que a Nocodeia criou para empresas fictícias, para você ver como pode ficar o da sua: cada um com um estilo, feito para o celular e com o contato pelo WhatsApp a um toque.</p></div>
<div class="grade">
${cartoes}
</div>
<p class="aviso">As empresas, os nomes, os endereços e os números dentro dos modelos são fictícios, e as fotos são ilustrativas (Unsplash). Os botões de WhatsApp e de telefone levam à Nocodeia.</p>
${chamada(l, 'site', 'modelos')}
</div>`,
  }));
}

// ---------- agência de SEO e GEO ----------
// Data e responsável, visíveis no fim da página e repetidos no schema (mudar a data quando o texto mudar).
const DATA_SERVICOS = '2026-12-27';
const ASSINA = {
  pt: d => `Atualizado em <time datetime="${d}">${new Date(d + 'T12:00:00Z').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</time>. Responsável: <a href="/sobre/">Alexandre Fornes</a>, fundador da Nocodeia.`,
  en: d => `Updated <time datetime="${d}">${new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</time>. Page maintained by Alexandre Fornes, founder of Nocodeia.`,
  es: d => `Actualizado el <time datetime="${d}">${new Date(d + 'T12:00:00Z').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}</time>. Responsable: Alexandre Fornes, fundador de Nocodeia.`,
};
const assinar = (corpo, l) => corpo.replace('</aside>', `</aside>\n<p class="leia">${ASSINA[l](DATA_SERVICOS)}</p>`);
const paginaLd = (l, url, nome, descricao) => ({ '@type': 'WebPage', '@id': `${BASE_URL}${url}#pagina`, url: `${BASE_URL}${url}`, name: nome, description: descricao, inLanguage: IDIOMAS[l].html, dateModified: DATA_SERVICOS,
  isPartOf: { '@id': `${BASE_URL}/#site` }, about: { '@id': `${BASE_URL}${url}#servico` }, author: { '@type': 'Person', '@id': `${BASE_URL}/#fundador`, name: 'Alexandre Fornes', url: `${BASE_URL}/sobre/` },
  publisher: { '@type': 'Organization', '@id': `${BASE_URL}/#empresa`, name: 'Nocodeia', url: `${BASE_URL}/` } });
const AG = {
  pt: { nome: 'Agência de SEO e GEO', titulo: 'Agência de SEO e GEO com dados para PMEs | Nocodeia',
    descricao: 'Seu cliente pesquisa no Google e na IA e não acha sua empresa? Usamos dados para você aparecer nos dois. Comece com um diagnóstico grátis.',
    zap: 'Olá! Vim pela página da agência de SEO e GEO e quero agendar o diagnóstico grátis.', fim: 'Novo plano', publico: 'Pequenas e médias empresas', catalogo: 'Serviços da agência',
    servicos: ['Consultoria de SEO', 'SEO para o Google', 'SEO para IA (Generative Engine Optimization)', 'Gestão do Google Meu Negócio (Perfil da Empresa) e Google Maps', 'Conteúdo para SEO', 'Google Ads e Meta Ads'],
    area: [{ '@type': 'City', name: 'Campinas' }, { '@type': 'City', name: 'São Paulo' }, { '@type': 'State', name: 'São Paulo' }, { '@type': 'Country', name: 'Brasil' }] },
  en: { nome: 'SEO and GEO Agency', titulo: 'SEO and GEO Agency for Small Businesses | Nocodeia',
    descricao: 'Your customers search on Google and ask AI, but can\'t find your business? We use data to help you show up in both. Start with a free assessment.',
    zap: 'Hi! I came from the SEO and GEO agency page and want to book the free assessment.', fim: 'New plan', publico: 'Small and mid-sized businesses', catalogo: 'Agency services',
    servicos: ['SEO consulting', 'SEO for Google', 'AI SEO (Generative Engine Optimization)', 'Google Business Profile and Google Maps management', 'SEO content', 'Google Ads and Meta Ads'] },
  es: { nome: 'Agencia SEO y GEO', titulo: 'Agencia SEO y GEO con datos para pymes | Nocodeia',
    descricao: '¿Tu cliente busca en Google y en la IA y no encuentra tu empresa? Usamos datos para que aparezcas en los dos. Empieza con un diagnóstico gratis.',
    zap: '¡Hola! Llegué por la página de la agencia SEO y GEO y quiero agendar el diagnóstico gratis.', fim: 'Nuevo plan', publico: 'Pequeñas y medianas empresas', catalogo: 'Servicios de la agencia',
    servicos: ['Consultoría SEO', 'SEO para Google', 'SEO para IA (Generative Engine Optimization)', 'Gestión de Google Business Profile y Google Maps', 'Contenido SEO', 'Google Ads y Meta Ads'] },
};
const altAg = Object.fromEntries(LS.map(l => [l, urlAgencia(l)]));
const faqAg = JSON.parse(readFileSync(join(AQUI, 'agencia', 'faq.json'), 'utf8'));
const cssAg = readFileSync(join(AQUI, 'agencia', 'estilo.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '');
for (const l of LS) {
  const A = AG[l], url = altAg[l], faq = faqAg[l];
  const zap = origem => `<a class="btn btn-zap" href="${esc(linkWhatsapp(A.zap))}" data-wa="${origem}" target="_blank" rel="noopener">${ICONE_ZAP}${esc(textos(l).hero.botao_whatsapp)}</a>`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    paginaLd(l, url, A.nome, A.descricao),
    { '@type': 'Service', '@id': `${BASE_URL}${url}#servico`, name: A.nome, serviceType: 'SEO, GEO (Generative Engine Optimization)', description: A.descricao, url: `${BASE_URL}${url}`,
      ...(A.area ? { areaServed: A.area } : {}), audience: { '@type': 'BusinessAudience', name: A.publico },
      hasOfferCatalog: { '@type': 'OfferCatalog', name: A.catalogo, itemListElement: A.servicos.map(n => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n } })) },
      provider: { '@type': 'ProfessionalService', '@id': `${BASE_URL}/#empresa`, name: 'Nocodeia', url: `${BASE_URL}/` } },
    { '@type': 'FAQPage', '@id': `${BASE_URL}${url}#faq`, inLanguage: IDIOMAS[l].html, mainEntity: faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) },
    breadcrumb(l, A.nome, url),
  ] };
  const corpo = assinar(frag('agencia', l), l).replace('{{ZAP_TOPO}}', zap('agencia-topo')).replace('{{ZAP_FIM}}', zap('agencia-fim')).replace('id="c-prox"', `id="c-prox" data-fim="${esc(A.fim)}"`)
    .replace('{{FAQ}}', faq.map(([q, r]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n'));
  gravar(join(url.slice(1), 'index.html'), pagina({
    l, titulo: A.titulo, descricao: A.descricao, canonico: url, alternativos: altAg, idiomas: altAg,
    imagem: '/assets/og-image.png', tipoOg: 'website', ld, atual: 'agencia', assunto: 'seo', cssExtra: cssAg, corpo,
    scriptExtra: `\n<script>${readFileSync(join(AQUI, 'agencia', 'ciclo.js'), 'utf8')}</script>`,
  }));
}

// ---------- páginas de serviço (nas 3 línguas; EN e ES em "trad") ----------
// Cada serviço tem uma pasta em _paginas/ com pt.html e faq.json; o estilo comum fica em sistema/estilo.css.
const nArtigos = readdirSync(join(SITE, '_blog', 'posts'), { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(SITE, '_blog', 'posts', d.name, 'pt.md')) && !JSON.parse(readFileSync(join(SITE, '_blog', 'posts', d.name, 'meta.json'), 'utf8')).draft).length;
const cssServico = readFileSync(join(AQUI, 'sistema', 'estilo.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '');
const SERVICOS = [
  { pasta: 'conteudo', url: '/producao-de-conteudo-com-ia/', nome: 'Produção de conteúdo com IA', titulo: 'Produção de conteúdo com IA para empresas | Nocodeia', css: 'estilo.css',
    descricao: 'Artigos para o blog, carrosséis e vídeos curtos criados com IA, revisados por pessoas e publicados só com a sua aprovação. Diagnóstico grátis de 45 minutos.',
    outros: ['Blog com IA', 'Carrossel com IA', 'Vídeos com IA', 'Conteúdo para redes sociais'], tipo: 'Produção de conteúdo com IA para blog, redes sociais e vídeo', zap: 'Olá! Vim pela página de conteúdo com IA e quero agendar o diagnóstico grátis.',
    trad: {
      en: { url: '/en/ai-content-creation/', nome: 'AI content creation', titulo: 'AI Content Creation for Small Business | Nocodeia',
        descricao: 'Blog articles, carousels and short videos created with AI, reviewed by people and published only with your approval. Free 45-min assessment.',
        outros: ['AI blog', 'AI carousels', 'AI videos', 'Social media content'], tipo: 'AI content creation for blog, social media and video', zap: 'Hi! I saw your AI content page and I\'d like to book the free assessment.' },
      es: { url: '/es/creacion-de-contenido-con-ia/', nome: 'Creación de contenido con IA', titulo: 'Creación de contenido con IA para empresas | Nocodeia',
        descricao: 'Artículos para el blog, carruseles y videos cortos creados con IA, revisados por personas y publicados solo con tu aprobación. Diagnóstico gratis de 45 min.',
        outros: ['Blog con IA', 'Carruseles con IA', 'Videos con IA', 'Contenido para redes sociales'], tipo: 'Creación de contenido con IA para blog, redes sociales y video', zap: '¡Hola! Los contacto desde la página de contenido con IA y quiero agendar el diagnóstico gratis.' },
    } },
  { pasta: 'bi', url: '/bi-para-pequenas-empresas/', nome: 'BI para pequenas empresas', titulo: 'BI para pequenas empresas: saiba o que vende | Nocodeia', css: 'estilo.css',
    descricao: 'BI que junta vendas, site, Google, Instagram e anúncios em um painel atualizado todo dia e mostra o que fazer primeiro. Diagnóstico grátis de 45 minutos.',
    outros: ['Business Intelligence', 'Inteligência de negócio', 'Painel de resultados', 'Dashboard para empresas'], tipo: 'Business Intelligence (BI) e painel de resultados', script: 'calc.js', zap: 'Olá! Vim pela página de BI e quero agendar o diagnóstico grátis.',
    trad: {
      en: { url: '/en/bi-for-small-business/', nome: 'BI for small business', titulo: 'BI for Small Business: See What Drives Sales | Nocodeia',
        descricao: 'BI that puts sales, website, Google, Instagram and ads into one dashboard, updated daily, and shows what to do first. Free 45-min assessment.',
        outros: ['Business intelligence', 'BI dashboard', 'Business dashboard'], tipo: 'Business intelligence (BI) and results dashboard', zap: 'Hi! I saw your BI page and I\'d like to book the free assessment.' },
      es: { url: '/es/bi-para-pymes/', nome: 'BI para pymes', titulo: 'BI para pymes: descubre qué trae ventas | Nocodeia',
        descricao: 'BI que reúne ventas, sitio, Google, Instagram y anuncios en un panel actualizado todos los días y muestra qué hacer primero. Diagnóstico gratis de 45 min.',
        outros: ['Business Intelligence', 'Inteligencia de negocios', 'Panel de resultados'], tipo: 'Business Intelligence (BI) y panel de resultados', zap: '¡Hola! Los contacto desde la página de BI y quiero agendar el diagnóstico gratis.' },
    } },
  { pasta: 'site', url: '/criacao-de-sites/', nome: 'Criação de sites', titulo: 'Criação de sites para pequenas empresas | Nocodeia', css: 'estilo.css',
    descricao: 'Criação de sites com SEO e GEO desde o início, no ar em 2 a 4 semanas. Se quiser, com medição e plano mensal com BI. Diagnóstico grátis de 45 minutos.',
    outros: ['Criação de site profissional', 'Site para empresas', 'Desenvolvimento de sites'], tipo: 'Criação de sites com SEO e GEO',
    trad: {
      en: { url: '/en/website-design/', nome: 'Website design', titulo: 'Website Design for Small Businesses | Nocodeia',
        descricao: 'Website design with SEO and GEO from the start, live in 2 to 4 weeks. Add tracking and a monthly plan with BI if you need them. Free 45-min assessment.',
        outros: ['Small business website design', 'Website development'], tipo: 'Website design with SEO and GEO', zap: 'Hi! I saw your website design page and I\'d like to book the free assessment.',
        modelos: ['Pet grooming, with booking', 'Pizzeria, with table booking and delivery', 'Classic Italian restaurant', 'Dental clinic'] },
      es: { url: '/es/creacion-de-paginas-web/', nome: 'Creación de páginas web', titulo: 'Creación de páginas web para pymes | Nocodeia',
        descricao: 'Creación de páginas web con SEO y GEO desde el inicio, en línea en 2 a 4 semanas. Si quieres, con medición y plan mensual con BI. Diagnóstico gratis.',
        outros: ['Diseño de páginas web', 'Creación de sitios web'], tipo: 'Creación de páginas web con SEO y GEO', zap: '¡Hola! Los contacto desde la página de creación de páginas web y quiero agendar el diagnóstico gratis.',
        modelos: ['Peluquería canina, con agenda', 'Pizzería, con reservas y pedidos', 'Restaurante italiano clásico', 'Clínica odontológica'] },
    } },
  { pasta: 'ads', url: '/gestao-de-google-ads/', nome: 'Gestão de Google Ads', titulo: 'Gestão de Google Ads para pequenas empresas | Nocodeia', css: 'estilo.css',
    descricao: 'Agência de Google Ads em Campinas que mede antes de gastar: entendemos o seu cliente ideal, rodamos a campanha e melhoramos com dados. Diagnóstico grátis.',
    outros: ['Agência de Google Ads', 'Gestão de campanhas no Google Ads', 'Gestão de tráfego pago'], tipo: 'Gestão de Google Ads e Meta Ads', script: 'calc.js', zap: 'Olá! Vim pela página de gestão de Google Ads e quero agendar o diagnóstico grátis.',
    trad: {
      en: { url: "/en/google-ads-management/", nome: "Google Ads management", titulo: "Google Ads Management for Small Businesses | Nocodeia",
        descricao: "A Google Ads agency that tracks before it spends: we learn who your ideal customer is, run the campaign and improve it with data. Free assessment.",
        outros: ["Google Ads agency", "PPC management"], tipo: "Google Ads and Meta Ads management", zap: "Hi! I saw your Google Ads management page and I'd like to book the free assessment." },
      es: { url: "/es/gestion-de-google-ads/", nome: "Gestión de Google Ads", titulo: "Gestión de Google Ads para pymes | Nocodeia",
        descricao: "Agencia de Google Ads que mide antes de gastar: entendemos quién es tu cliente ideal, activamos la campaña y la mejoramos con datos. Diagnóstico gratis.",
        outros: ["Agencia de Google Ads", "Gestión de campañas de Google Ads"], tipo: "Gestión de Google Ads y Meta Ads", zap: "¡Hola! Los contacto desde la página de gestión de Google Ads y quiero agendar el diagnóstico gratis." },
    } },
  { pasta: 'crm', url: '/crm-para-pequenas-empresas/', nome: 'CRM para pequenas empresas', titulo: 'CRM para pequenas empresas que acha clientes | Nocodeia', css: 'estilo.css',
    descricao: 'CRM que organiza as vendas e indica empresas parecidas com os seus melhores clientes, em uma base de 28 milhões. Teste de 14 dias e diagnóstico grátis.',
    outros: ['CRM de vendas B2B', 'Sistema CRM', 'Implantação de CRM'], tipo: 'Implantação de CRM e prospecção B2B', script: 'calc.js', zap: 'Olá! Vim pela página de CRM e quero agendar o diagnóstico grátis.',
    trad: {
      en: { url: '/en/crm-for-small-business/', nome: 'CRM for small business', titulo: 'CRM for Small Business That Finds Customers | Nocodeia',
        descricao: 'A CRM that organizes your sales and, in Brazil, suggests companies like your best customers from a database of 28 million. Free 45-min assessment.',
        outros: ['B2B sales CRM', 'CRM setup'], tipo: 'CRM setup and B2B prospecting in Brazil', zap: 'Hi! I saw your CRM page and I\'d like to book the free assessment.' },
      es: { url: '/es/crm-para-pymes/', nome: 'CRM para pymes', titulo: 'CRM para pymes que encuentra clientes | Nocodeia',
        descricao: 'CRM que organiza tus ventas y, en Brasil, sugiere empresas parecidas a tus mejores clientes en una base de 28 millones. Diagnóstico gratis de 45 min.',
        outros: ['CRM de ventas B2B', 'Implementación de CRM'], tipo: 'Implementación de CRM y prospección B2B en Brasil', zap: '¡Hola! Los contacto desde la página de CRM y quiero agendar el diagnóstico gratis.' },
    } },
  { pasta: 'agente', url: '/agente-de-ia/', nome: 'Agente de IA para empresas', titulo: 'Agente de IA para empresas: atendimento 24 horas | Nocodeia', css: 'estilo.css',
    descricao: 'Agente de IA que atende no WhatsApp, no site e no Instagram, tira dúvidas, agenda e chama a sua equipe quando precisa. Diagnóstico grátis de 45 minutos.',
    outros: ['Agente de IA para WhatsApp', 'Atendente com IA', 'Chatbot com IA'], tipo: 'Criação de agente de IA para atendimento e vendas', script: 'exemplos.js',
    trad: {
      en: { url: "/en/ai-agents-for-business/", nome: "AI agents for business", titulo: "AI Agents for Business: 24/7 Customer Service | Nocodeia",
        descricao: "An AI agent that answers customers on WhatsApp, your website and Instagram, books appointments and alerts your team when needed. Free 45-min assessment.",
        outros: ["AI agent for WhatsApp", "AI customer service agent", "AI chatbot"], tipo: "AI agent development for customer service and sales", zap: "Hi! I saw your AI agents page and I'd like to book the free assessment." },
      es: { url: "/es/agente-de-ia-para-empresas/", nome: "Agente de IA para empresas", titulo: "Agente de IA para empresas: atención 24 horas | Nocodeia",
        descricao: "Agente de IA que atiende en WhatsApp, en tu sitio y en Instagram, resuelve dudas, agenda y llama a tu equipo cuando hace falta. Diagnóstico gratis.",
        outros: ["Agente de IA para WhatsApp", "Asistente con IA", "Chatbot con IA"], tipo: "Creación de agentes de IA para atención y ventas", zap: "¡Hola! Los contacto desde la página de agente de IA y quiero agendar el diagnóstico gratis." },
    } },
  { pasta: 'sistema', url: '/sistema-sob-medida/', nome: 'Sistema sob medida', titulo: 'Sistema e software sob medida para empresas | Nocodeia',
    descricao: 'Criamos o sistema sob medida que tira a sua empresa da planilha: pedidos, metas, ordens de serviço ou portal do cliente. Diagnóstico grátis.',
    outros: ['Software sob medida', 'Software personalizado'], tipo: 'Desenvolvimento de software sob medida',
    trad: {
      en: { url: "/en/custom-software-development/", nome: "Custom software development", titulo: "Custom Software for Small Businesses | Nocodeia",
        descricao: "We build the custom software that gets your company out of spreadsheets: orders, goals, work orders or a client portal. Free 45-min assessment.",
        outros: ["Bespoke software", "Custom business software"], tipo: "Custom software development", zap: "Hi! I saw your custom software page and I'd like to book the free assessment." },
      es: { url: "/es/software-a-la-medida/", nome: "Software a la medida", titulo: "Software a la medida para pymes | Nocodeia",
        descricao: "Creamos el software a la medida que saca a tu empresa de la hoja de cálculo: pedidos, metas, órdenes de servicio o portal del cliente. Diagnóstico gratis.",
        outros: ["Sistema a medida", "Software personalizado"], tipo: "Desarrollo de software a la medida", zap: "¡Hola! Los contacto desde la página de software a la medida y quiero agendar el diagnóstico gratis." },
    } },
  { pasta: 'automacao', url: '/automacao-de-processos/', nome: 'Automação de processos', titulo: 'Automação de processos para PMEs: menos custo | Nocodeia',
    descricao: 'Pedido, cobrança e relatório sem copiar e colar. Automatizamos os processos da sua empresa em 1 a 3 semanas, com preço fechado. Diagnóstico grátis.',
    outros: ['Automação empresarial', 'Integração de sistemas'], tipo: 'Automação de processos e integração de sistemas', script: 'calc.js',
    trad: {
      en: { url: "/en/business-process-automation/", nome: "Business process automation", titulo: "Business Process Automation for Small Businesses | Nocodeia",
        descricao: "Orders, billing and reports with no copying and pasting. We automate your company's processes in 1 to 3 weeks, at a fixed price. Free assessment.",
        outros: ["Workflow automation", "Systems integration"], tipo: "Business process automation and systems integration", zap: "Hi! I saw your process automation page and I'd like to book the free assessment." },
      es: { url: "/es/automatizacion-de-procesos/", nome: "Automatización de procesos", titulo: "Automatización de procesos para pymes | Nocodeia",
        descricao: "Pedidos, cobros y reportes sin copiar y pegar. Automatizamos los procesos de tu empresa en 1 a 3 semanas, con precio definido. Diagnóstico gratis.",
        outros: ["Automatización empresarial", "Integración de sistemas"], tipo: "Automatización de procesos e integración de sistemas", zap: "¡Hola! Los contacto desde la página de automatización de procesos y quiero agendar el diagnóstico gratis." },
    } },
];
for (const B of SERVICOS) for (const l of ['pt', ...Object.keys(B.trad || {})]) {
  const S = l === 'pt' ? B : { ...B, ...B.trad[l] }, { url, nome, titulo, descricao, pasta } = S;
  const alt = { pt: B.url, ...Object.fromEntries(Object.entries(B.trad || {}).map(([k, t]) => [k, t.url])) };
  const faq = JSON.parse(readFileSync(join(AQUI, pasta, l === 'pt' ? 'faq.json' : `faq.${l}.json`), 'utf8'));
  const msg = S.zap || `Olá! Vim pela página de ${nome.toLowerCase()} e quero agendar o diagnóstico grátis.`;
  const zap = origem => `<a class="btn btn-zap" href="${esc(linkWhatsapp(msg))}" data-wa="${origem}" target="_blank" rel="noopener">${ICONE_ZAP}${esc(textos(l).hero.botao_whatsapp)}</a>`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    paginaLd(l, url, nome, descricao),
    { '@type': 'Service', '@id': `${BASE_URL}${url}#servico`, name: nome, alternateName: S.outros, serviceType: S.tipo, description: descricao, url: `${BASE_URL}${url}`,
      ...(AG[l].area ? { areaServed: AG[l].area } : {}), audience: { '@type': 'BusinessAudience', name: AG[l].publico },
      provider: { '@type': 'ProfessionalService', '@id': `${BASE_URL}/#empresa`, name: 'Nocodeia', url: `${BASE_URL}/` } },
    { '@type': 'FAQPage', '@id': `${BASE_URL}${url}#faq`, inLanguage: IDIOMAS[l].html, mainEntity: faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) },
    breadcrumb(l, nome, url),
  ] };
  gravar(join(url.slice(1), 'index.html'), pagina({
    l, titulo, descricao, canonico: url, alternativos: alt, idiomas: { en: '/en/', es: '/es/', ...alt },
    imagem: '/assets/og-image.png', tipoOg: 'website', ld, assunto: pasta, cssExtra: cssAg + cssServico + (S.css ? readFileSync(join(AQUI, pasta, S.css), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '') : ''),
    corpo: assinar(frag(pasta, l), l).replace('{{ZAP_TOPO}}', zap(`${pasta}-topo`)).replace('{{ZAP_FIM}}', zap(`${pasta}-fim`)).replace('{{ARTIGOS}}', String(nArtigos))
      .replace('{{MODELOS}}', MODELOS.map((m, i) => `<a href="/modelos/${m.slug}/"${l === 'pt' ? '' : ' hreflang="pt-BR"'}><img src="/modelos/img/${m.slug}.jpg" width="1280" height="800" alt="" loading="lazy" decoding="async"><span>${esc(S.modelos ? S.modelos[i] : m.titulo)}</span></a>`).join(''))
      .replace('{{FAQ}}', faq.map(([q, r]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n')),
    scriptExtra: S.script ? `\n<script>${readFileSync(join(AQUI, pasta, S.script), 'utf8').trim()}</script>` : '',
  }));
}

// ---------- sobre (só em português, sem foto: decisão do Alexandre em 26/12/2026) ----------
{
  const url = '/sobre/', l = 'pt';
  const titulo = 'Alexandre Fornes, fundador da Nocodeia | Sobre';
  const descricao = 'Fundador da Nocodeia. Foi de estagiário a gerente para a América Latina na IBM e Head de Vendas da Rocket.Chat. Mestrado nos EUA e 25+ anos em tecnologia.';
  const msg = 'Olá! Vim pela página Sobre e quero agendar o diagnóstico grátis.';
  const zap = origem => `<a class="btn btn-zap" href="${esc(linkWhatsapp(msg))}" data-wa="${origem}" target="_blank" rel="noopener">${ICONE_ZAP}${esc(textos(l).hero.botao_whatsapp)}</a>`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ProfilePage', '@id': `${BASE_URL}${url}#pagina`, url: `${BASE_URL}${url}`, name: titulo, description: descricao, inLanguage: IDIOMAS[l].html, isPartOf: { '@id': `${BASE_URL}/#site` }, mainEntity: { '@id': `${BASE_URL}/#fundador` } },
    { '@type': 'Person', '@id': `${BASE_URL}/#fundador`, name: 'Alexandre Fornes', url: `${BASE_URL}${url}`, jobTitle: 'Fundador da Nocodeia', description: descricao,
      worksFor: { '@type': 'ProfessionalService', '@id': `${BASE_URL}/#empresa`, name: 'Nocodeia', url: `${BASE_URL}/` },
      alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Hult International Business School' }, { '@type': 'CollegeOrUniversity', name: 'Fundação Getulio Vargas (FGV)' }],
      knowsAbout: ['Inteligência artificial para empresas', 'SEO', 'GEO (Generative Engine Optimization)', 'CRM', 'Automação de processos', 'Business Analytics', 'Estruturação da área comercial'], knowsLanguage: ['pt-BR', 'en', 'es'] },
    breadcrumb(l, 'Sobre', url),
  ] };
  gravar('sobre/index.html', pagina({
    l, titulo, descricao, canonico: url, alternativos: { pt: url }, idiomas: { pt: url, en: '/en/', es: '/es/' },
    imagem: '/assets/og-image.png', tipoOg: 'profile', ld, atual: 'sobre', cssExtra: cssAg + '.so .txt{display:grid;gap:1rem;color:#D3D6E0;font-size:1.1rem}.so .txt a,.so .ver-pn a{color:#B9A6FF}.so h1{max-width:18ch}',
    corpo: frag('sobre', l).replace('{{ZAP_TOPO}}', zap('sobre-topo')).replace('{{ZAP_FIM}}', zap('sobre-fim')),
  }));
}

// ---------- 404 ----------
const E404 = {
  pt: { titulo: 'Página não encontrada | Nocodeia', h1: 'Página não encontrada', texto: 'O endereço que você abriu não existe ou mudou de lugar. Estes caminhos levam ao que a maioria procura:', inicio: 'Ir para o início', blog: 'Ver o blog', casos: 'Ver os casos', calc: 'Calculadora de WhatsApp', blogUrl: '/blog/', calcUrl: CALC.pt.url },
  en: { titulo: 'Page not found | Nocodeia', h1: 'Page not found', texto: 'The address you opened doesn\'t exist or has moved. These links lead to what most people look for:', inicio: 'Go to the home page', blog: 'Read the blog', casos: 'See the case studies', calc: 'WhatsApp cost calculator', blogUrl: '/en/blog/', calcUrl: CALC.en.url },
  es: { titulo: 'Página no encontrada | Nocodeia', h1: 'Página no encontrada', texto: 'La dirección que abriste no existe o cambió de lugar. Estos enlaces llevan a lo que la mayoría busca:', inicio: 'Ir al inicio', blog: 'Ver el blog', casos: 'Ver los casos', calc: 'Calculadora de WhatsApp', blogUrl: '/es/blog/', calcUrl: CALC.es.url },
};
const CASOS = { pt: '/casos/', en: '/en/cases/', es: '/es/casos/' };
for (const l of LS) {
  const E = E404[l], c = textos(l);
  gravar(join(IDIOMAS[l].base.slice(1), '404.html'), pagina({
    l, titulo: E.titulo, descricao: E.texto, noindex: true, alternativos: {}, idiomas: { pt: '/', en: '/en/', es: '/es/' },
    imagem: '/assets/og-image.png', tipoOg: 'website', ld: null,
    corpo: `<div class="wrap"><div class="erro404">
<p class="codigo">404</p>
<h1>${esc(E.h1)}</h1>
<p>${esc(E.texto)}</p>
<div class="acoes"><a class="btn btn-main" href="${inicio(l)}">${esc(E.inicio)}</a><a class="btn btn-zap" href="${E.blogUrl}">${esc(E.blog)}</a><a class="btn btn-zap" href="${CASOS[l]}">${esc(E.casos)}</a><a class="btn btn-zap" href="${E.calcUrl}">${esc(E.calc)}</a></div>
<p class="contato">${esc(c.rodape.local)} · <!--email_off--><a href="mailto:${esc(empresa().email)}">${esc(empresa().email)}</a><!--/email_off--></p>
</div></div>`,
  }));
}
console.log(`ok: ${gravados.length} páginas.`);
