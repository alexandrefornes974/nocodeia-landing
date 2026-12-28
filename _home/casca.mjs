// Casco comum das páginas do site: topo, rodapé, botão de WhatsApp, GTM adiado e CSS base.
// Usado pela home (_home/build.mjs), pelo blog (_blog/build.mjs) e pelos cases (_casos/build.mjs),
// para os três terem sempre o mesmo visual. Os textos vêm de _home/conteudo/*.yml.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { avisoCookies } from '../_blog/aviso-cookies.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const SITE = join(AQUI, '..');

// O pacote "yaml" pode estar em _home/node_modules (npm ci em _home) ou em _blog/node_modules (npm install em _blog).
function carregarYaml() {
  for (const pasta of [AQUI, join(SITE, '_blog')]) {
    try { return createRequire(join(pasta, 'package.json'))('yaml'); } catch { /* tenta a próxima */ }
  }
  throw new Error('Falta o pacote "yaml": rode "npm ci" em site/_home ou "npm install" em site/_blog.');
}
const YAML = carregarYaml();

export const BASE_URL = 'https://nocodeiaww.com';
export const GTM = 'GTM-W3GSX8NZ';
export const IDIOMAS = {
  pt: { base: '', html: 'pt-BR', og: 'pt_BR', rotulo: 'Português' },
  en: { base: '/en', html: 'en', og: 'en_US', rotulo: 'English' },
  es: { base: '/es', html: 'es', og: 'es_ES', rotulo: 'Español' },
};
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const cache = {};
const lerYml = f => (cache[f] ??= YAML.parse(readFileSync(join(AQUI, 'conteudo', f), 'utf8')));
export const empresa = () => lerYml('empresa.yml');
export const textos = l => lerYml(`${l}.yml`);

// Título da aba e do Google: a marca só entra quando o total cabe em 60 caracteres (o Google corta o resto).
export const comMarca = t => (t.length + 11 <= 60 ? `${t} | Nocodeia` : t);

// CSS sem comentários e sem quebras, para ir inline no <head>.
export const cssArquivo = nome => readFileSync(join(AQUI, nome), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').trim();

export const ICONE_ZAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z"/></svg>';
const ICONE_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

export const linkWhatsapp = msg => `https://wa.me/${empresa().whatsapp}?text=${encodeURIComponent(msg)}`;
export const urlAgencia = l => ({ pt: '/agencia-de-seo-e-geo/', en: '/en/seo-geo-agency/', es: '/es/agencia-seo-y-geo/' })[l];
export const urlCasos = l => ({ pt: '/casos/', en: '/en/cases/', es: '/es/casos/' })[l];

// Google Tag Manager carregado depois da página (não trava a tela) e SÓ depois do aceite (NW-D02, 08/12/2026):
// nada do Google sai antes da escolha, nem o sinal sem cookies do modo de consentimento (regra do Alexandre:
// o ping conta como disparo). Com o aceite salvo de visita anterior, continua esperando 5 s ou a 1ª interação.
// A fila de dados existe desde o início: o que foi empurrado antes do GTM carregar é lido quando ele chega.
export const gtmAdiado = () => `<!-- Google Tag Manager: só depois do aceite (Estatísticas ou Marketing) e depois da página. A fila de dados existe desde o início. -->
<script>
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
(function(w,d){var foi=0,pronto=0,ns=(w.NOCODEIA_AVISO&&w.NOCODEIA_AVISO.namespace)||'nocodeia';
function lido(id){try{return localStorage.getItem('stcm.'+ns+'.consent.'+id)==='true'}catch(e){return false}}
var ok=lido('analytics')||lido('marketing');
function gtm(){if(foi||!ok||!pronto)return;foi=1;w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=${GTM}';d.head.appendChild(j);}
function ja(){pronto=1;gtm();}
function depois(){setTimeout(ja,5000);}
if(d.readyState==='complete')depois();else w.addEventListener('load',depois);
['scroll','pointerdown','keydown','touchstart'].forEach(function(e){w.addEventListener(e,ja,{once:true,passive:true});});
var nc=w.ncConsent;if(nc&&nc.atualizar){var at=nc.atualizar;nc.atualizar=function(a,m){at(a,m);var antes=ok;ok=!!(a||m);if(ok&&!antes)ja();};}
})(window,document);
</script>`;
// Sem o <noscript> do GTM: sem JavaScript o aviso de cookies não aparece, então não há aceite (NW-D02).
export const gtmNoscript = () => '';

// Tudo o que a Nocodeia faz, em 3 grupos (menu da home e das páginas internas, só em português).
// Serviço que ganhar página própria troca a âncora da home pelo endereço dela aqui, e o menu todo acompanha.
export const SOLUCOES = {
  pt: [
    ['Ser encontrado', 'SEO, anúncios, site, blog, posts e vídeos', [
      ['Agência de SEO e GEO', '/agencia-de-seo-e-geo/'], ['Gestão de Google Ads', '/gestao-de-google-ads/'], ['Criação de sites', '/criacao-de-sites/'],
      ['Conteúdo com IA: blog, posts e vídeos', '/producao-de-conteudo-com-ia/']]],
    ['Vender e atender', 'Agente de IA, CRM, prospecção e agenda', [
      ['Agente de IA para empresas', '/agente-de-ia/'], ['CRM', '/crm-para-pequenas-empresas/'], ['Prospecção B2B', '/#clientes-novos'], ['Agenda e lembretes', '/#agenda']]],
    ['Reduzir custos', 'Automação, sistemas e dados', [
      ['Automação de processos', '/automacao-de-processos/'], ['Sistema sob medida', '/sistema-sob-medida/'], ['Painel de resultados (BI)', '/bi-para-pequenas-empresas/']]],
  ],
  en: [
    ['Get found', 'SEO, ads, website, blog, posts and videos', [
      ['SEO and GEO agency', '/en/seo-geo-agency/'], ['Google Ads management', '/en/google-ads-management/'], ['Website design', '/en/website-design/'],
      ['AI content: blog, posts and videos', '/en/ai-content-creation/']]],
    ['Sell and serve', 'AI agent, CRM, prospecting and calendar', [
      ['AI agents for business', '/en/ai-agents-for-business/'], ['CRM', '/en/crm-for-small-business/'], ['B2B prospecting', '/en/#clientes-novos'], ['Calendar and reminders', '/en/#agenda']]],
    ['Cut costs', 'Automation, systems and data', [
      ['Process automation', '/en/business-process-automation/'], ['Custom software', '/en/custom-software-development/'], ['Results dashboard (BI)', '/en/bi-for-small-business/']]],
  ],
  es: [
    ['Que te encuentren', 'SEO, anuncios, sitio, blog, publicaciones y videos', [
      ['Agencia SEO y GEO', '/es/agencia-seo-y-geo/'], ['Gestión de Google Ads', '/es/gestion-de-google-ads/'], ['Creación de páginas web', '/es/creacion-de-paginas-web/'],
      ['Contenido con IA: blog, publicaciones y videos', '/es/creacion-de-contenido-con-ia/']]],
    ['Vender y atender', 'Agente de IA, CRM, prospección y agenda', [
      ['Agente de IA para empresas', '/es/agente-de-ia-para-empresas/'], ['CRM', '/es/crm-para-pymes/'], ['Prospección B2B', '/es/#clientes-novos'], ['Agenda y recordatorios', '/es/#agenda']]],
    ['Reducir costos', 'Automatización, sistemas y datos', [
      ['Automatización de procesos', '/es/automatizacion-de-procesos/'], ['Software a la medida', '/es/software-a-la-medida/'], ['Panel de resultados (BI)', '/es/bi-para-pymes/']]],
  ],
};
/** Grupos de soluções; naHome tira o caminho das âncoras para não recarregar a página. */
export const gruposSolucoes = (naHome = false, l = 'pt') => SOLUCOES[l].map(([g, r, itens]) =>
  `<details><summary>${esc(g)}<small>${esc(r)}</small></summary>${itens.map(([t, h]) => `<a href="${naHome ? h.replace(/^\/(en\/|es\/)?#/, '#') : h}">${esc(t)}</a>`).join('')}</details>`).join('');

const PULAR = { pt: 'Pular para o conteúdo', en: 'Skip to content', es: 'Saltar al contenido' };
const RODAPE = { pt: 'Rodapé', en: 'Footer', es: 'Pie de página' };
/** Âncora do botão "Agendar diagnóstico": com assunto, a home já abre a mensagem do WhatsApp sobre ele (lista `as` em _home/nova/pt.html). */
export const diag = assunto => (assunto ? `diagnostico-${assunto}` : 'diagnostico');
export const pular = l => `<a class="pular" href="#conteudo">${PULAR[l]}</a>`;

/**
 * Topo do site.
 * l: idioma; idiomas: { pt, en, es } com o endereço desta página em cada idioma;
 * naHome: true na própria home (links viram âncoras da página); atual: 'casos' | 'modelos' | 'blog' marca o item do menu.
 */
export function topo(l, { idiomas, naHome = false, atual = null, assunto = '' }) {
  const c = textos(l), emp = empresa(), base = IDIOMAS[l].base;
  const ancora = id => (naHome ? `#${id}` : `${base}/#${id}`);
  const itens = [
    [urlAgencia(l), c.menu.agencia, 'agencia'], [urlCasos(l), c.menu.casos, 'casos'],
    // Modelos e Sobre: só em português
    ...(c.menu.modelos ? [['/modelos/', c.menu.modelos, 'modelos']] : []),
    [c.rodape.blog_url, c.menu.blog, 'blog'],
    [l === 'pt' ? '/sobre/' : `${base}/#sobre`, { pt: 'Sobre', en: 'About', es: 'Nosotros' }[l], 'sobre'],
  ];
  const marca = k => (k && k === atual ? ' aria-current="page"' : '');
  const lista = `<li><details class="sol"><summary>${esc(c.menu.o_que_fazemos)}</summary><div class="mega">${SOLUCOES[l].map(([g, , s]) => `<div><b>${esc(g)}</b>${s.map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join('')}</div>`).join('')}</div></details></li>` + itens.map(([h, t, k]) => `<li><a href="${h}"${marca(k)}>${esc(t)}</a></li>`).join('');
  const painel = gruposSolucoes(false, l) + [...itens.filter(i => i[2] !== 'agencia'), [ancora('como-funciona'), c.menu.como_funciona, null], [ancora('duvidas'), l === 'pt' ? 'Perguntas frequentes' : c.menu.duvidas, null]].map(([h, t, k]) => `<a href="${h}"${marca(k)}>${esc(k === 'agencia' ? c.menu.agencia_nome || t : t)}</a>`).join('');
  const seletor = Object.entries(IDIOMAS).map(([k, I]) =>
    `<a href="${idiomas[k] || `${I.base}/`}" hreflang="${I.html}" lang="${I.html}"${k === l ? ' aria-current="page"' : ''} title="${I.rotulo}">${k.toUpperCase()}</a>`).join('');
  const inicio = `${base}/`;
  return `<header class="topo">
<div class="wrap nav">
<a class="logo" href="${inicio}" aria-label="${esc(emp.nome)}"><img src="/assets/logo_h.webp" alt="${esc(emp.nome)}" width="120" height="44"></a>
<div class="menu">
<nav aria-label="${esc(c.menu.navegacao || 'Principal')}"><ul>${lista}</ul></nav>
<div class="idiomas" role="group" aria-label="${esc(c.menu.idioma)}">${seletor}</div>
<a class="btn btn-main btn-cta" href="${ancora(diag(assunto))}">${esc(c.menu.botao)}</a>
<details class="burger"><summary aria-label="${esc(c.menu.abrir_menu)}">${ICONE_MENU}</summary>
<div class="painel">${painel}<a href="${ancora(diag(assunto))}">${esc(c.menu.botao)}</a><div class="idiomas" role="group" aria-label="${esc(c.menu.idioma)}">${seletor}</div></div>
</details>
</div>
</div>
</header>`;
}

export function rodape(l) {
  const c = textos(l), emp = empresa();
  const temCnpj = emp.cnpj && emp.razao_social;
  return `<footer class="site">
<div class="wrap cols">
<div>${esc(emp.nome)} · ${esc(c.rodape.local)}<br>${temCnpj ? `${esc(emp.razao_social)} · ${esc(c.rodape.cnpj)} ${esc(emp.cnpj)}<br>` : ''}<!--email_off--><a href="mailto:${esc(emp.email)}">${esc(emp.email)}</a><!--/email_off--><br>© ${new Date().getFullYear()} ${esc(emp.nome)}. ${esc(c.rodape.direitos)}</div>
<nav aria-label="${RODAPE[l]}">${emp.redes.map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener me">${esc(r.nome)}</a>`).join('')}<a href="${esc(c.rodape.casos_url)}">${esc(c.menu.casos)}</a>${c.menu.agencia ? `<a href="${urlAgencia(l)}">${esc(c.menu.agencia_nome)}</a>` : ''}${l === 'pt' ? '<a href="/gestao-de-google-ads/">Gestão de Google Ads</a><a href="/criacao-de-sites/">Criação de sites</a><a href="/agente-de-ia/">Agente de IA</a><a href="/crm-para-pequenas-empresas/">CRM</a><a href="/automacao-de-processos/">Automação de processos</a><a href="/sistema-sob-medida/">Sistema sob medida</a><a href="/bi-para-pequenas-empresas/">BI</a><a href="/producao-de-conteudo-com-ia/">Conteúdo com IA</a><a href="/sobre/">Sobre</a>' : l === 'en' ? '<a href="/en/google-ads-management/">Google Ads management</a><a href="/en/website-design/">Website design</a><a href="/en/ai-agents-for-business/">AI agents</a><a href="/en/crm-for-small-business/">CRM</a><a href="/en/business-process-automation/">Process automation</a><a href="/en/custom-software-development/">Custom software</a><a href="/en/bi-for-small-business/">BI</a><a href="/en/ai-content-creation/">AI content</a>' : '<a href="/es/gestion-de-google-ads/">Gestión de Google Ads</a><a href="/es/creacion-de-paginas-web/">Creación de páginas web</a><a href="/es/agente-de-ia-para-empresas/">Agente de IA</a><a href="/es/crm-para-pymes/">CRM</a><a href="/es/automatizacion-de-procesos/">Automatización de procesos</a><a href="/es/software-a-la-medida/">Software a la medida</a><a href="/es/bi-para-pymes/">BI</a><a href="/es/creacion-de-contenido-con-ia/">Contenido con IA</a>'}${c.menu.modelos ? `<a href="/modelos/">${esc(c.menu.modelos)}</a>` : ''}<a href="${esc(c.rodape.blog_url)}">${esc(c.menu.blog)}</a><a href="${esc(c.rodape.privacidade_url)}">${esc(c.rodape.privacidade)}</a></nav>
</div>
</footer>`;
}

export const zapFlutuante = l => {
  const c = textos(l);
  return `<a class="float-zap" href="${esc(linkWhatsapp(c.hero.mensagem_whatsapp))}" data-wa="flutuante" target="_blank" rel="noopener" aria-label="${esc(c.hero.botao_whatsapp)}">${ICONE_ZAP}</a>`;
};

// ---------- serviços (as 4 abas da home) ----------
// Categoria de cada post ou case: o "service" do meta.json aponta para uma das 4 abas.
const ABA_DO_SERVICO = {
  'site-seo-geo': 0, site: 0,
  agentes: 1,
  automacao: 2, 'raio-x': 2, continuo: 2,
  mvp: 3, 'sistema-interno': 3, sistemas: 3,
};
export const servicosConhecidos = Object.keys(ABA_DO_SERVICO);
/** Aba da home para um "service": { id, nome, titulo, prazo, ordem } no idioma pedido (ou null). */
export function servico(l, chave) {
  const i = ABA_DO_SERVICO[chave];
  if (i == null) return null;
  const s = textos(l).servicos.itens[i];
  return { id: s.id, nome: s.nome, titulo: s.titulo, prazo: s.prazo, ordem: i, url: s.pagina || `${IDIOMAS[l].base}/#${s.id}` };
}
/** As 4 abas, na ordem da home. */
export const servicosDaHome = l => textos(l).servicos.itens.map((s, i) => ({ id: s.id, nome: s.nome, ordem: i }));

/** Bloco "Quer isso na sua empresa?" do fim de posts e cases. */
// destaque (opcional, do meta.json do post): troca nome, título, prazo e link do serviço no quadro
// Nome por extenso do serviço, usado nos links do fim de artigos e cases: diz ao leitor, ao Google e às IAs do que a página trata.
const NOME_DO_SERVICO = {
  '/criacao-de-sites/': 'Criação de sites para pequenas empresas', '/agente-de-ia/': 'Agente de IA para empresas', '/automacao-de-processos/': 'Automação de processos', '/sistema-sob-medida/': 'Sistema sob medida', '/crm-para-pequenas-empresas/': 'CRM para pequenas empresas',
  '/en/website-design/': 'Website design for small businesses', '/en/ai-agents-for-business/': 'AI agents for business', '/en/business-process-automation/': 'Business process automation', '/en/custom-software-development/': 'Custom software development', '/en/crm-for-small-business/': 'CRM for small business',
  '/es/creacion-de-paginas-web/': 'Creación de páginas web para pymes', '/es/agente-de-ia-para-empresas/': 'Agente de IA para empresas', '/es/automatizacion-de-procesos/': 'Automatización de procesos', '/es/software-a-la-medida/': 'Software a la medida', '/es/crm-para-pymes/': 'CRM para pymes',
};
export function chamada(l, chave, origem, destaque) {
  const c = textos(l), b = servico(l, chave), s = b && { ...b, ...destaque }, base = IDIOMAS[l].base, K = c.chamada;
  // mesma frase da opção marcada no diagnóstico da home (as opções seguem a ordem das abas)
  const frase = s && (destaque?.frase ?? c.diagnostico.opcoes[s.ordem]?.frase); // o post pode dizer a própria frase (meta.json, chamada.<idioma>.frase)
  const u = s?.url || '';
  const assunto = !s ? '' : /#anuncios$|google-ads/.test(u) ? 'ads' : /#crm$|\/crm-/.test(u) ? 'crm' : /agenc/.test(u) ? 'seo' : ['site', 'agente', 'automacao', 'sistema'][s.ordem];
  const msg = `${c.diagnostico.mensagem_inicio}${frase ? ` ${c.diagnostico.mensagem_precisa} ${frase}` : ''}. ${c.diagnostico.mensagem_fim}`;
  return `<aside class="chamada" aria-labelledby="chamada-titulo">
${s ? `<a class="tag" href="${s.url}">${esc(NOME_DO_SERVICO[s.url] || s.nome)}</a>` : ''}
<h2 id="chamada-titulo">${esc(K.titulo)}</h2>
<p>${s ? `${esc(s.titulo)}. ${esc(s.prazo)} ` : ''}${esc(K.nota)}</p>
<div class="acoes">
<a class="btn btn-claro" href="${base}/#${diag(assunto)}">${esc(K.botao)}</a>
<a class="btn btn-zap" href="${esc(linkWhatsapp(msg))}" data-wa="${esc(origem)}" target="_blank" rel="noopener">${ICONE_ZAP}${esc(c.hero.botao_whatsapp)}</a>
${s ? `<a class="ver" href="${s.url}">${esc(K.ver_servico)} →</a>` : ''}
</div>
</aside>`;
}

// Script comum das páginas internas: fecha o menu do celular e mede cliques no WhatsApp.
export const SCRIPT_COMUM = `<script>
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-wa]');if(a){window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'whatsapp_click',wa_origem:a.getAttribute('data-wa')});}
document.querySelectorAll('.burger[open],.sol[open]').forEach(function(m){if(!m.contains(e.target)||e.target.closest('.painel a,.mega a'))m.removeAttribute('open');});});
document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('.burger[open],.sol[open]').forEach(function(m){m.open=false;m.firstElementChild.focus();});});
</script>`;

/**
 * Página interna completa (blog e cases).
 * alternativos: { pt, en, es } só com os idiomas em que a página existe (vira hreflang);
 * idiomas: { pt, en, es } para o seletor (idioma sem versão aponta para outra página, como o índice).
 */
export function pagina({ l, titulo, descricao, canonico, alternativos, idiomas, imagem, tipoOg, ld, corpo, atual, assunto = '', cssExtra = '', scriptExtra = '', preload = '', noindex = false }) {
  const I = IDIOMAS[l], emp = empresa();
  // noindex (página 404): sem canonical nem hreflang, porque ela responde em qualquer endereço
  const hreflang = noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${BASE_URL}${canonico}">\n` + Object.entries(alternativos).map(([k, u]) => `<link rel="alternate" hreflang="${IDIOMAS[k].html}" href="${BASE_URL}${u}">`).join('\n')
    + `\n<link rel="alternate" hreflang="x-default" href="${BASE_URL}${alternativos.pt || alternativos[l]}">`;
  const css = cssArquivo('casca.css') + cssArquivo('paginas.css') + cssExtra;
  return `<!doctype html>
<html lang="${I.html}">
<head>
${avisoCookies(l)}
${gtmAdiado()}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
${hreflang}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/assets/icon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta name="theme-color" content="#0E0F14">
<meta property="og:type" content="${tipoOg}">
<meta property="og:site_name" content="${esc(emp.nome)}">
<meta property="og:locale" content="${I.og}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
${noindex ? '' : `<meta property="og:url" content="${BASE_URL}${canonico}">\n`}<meta property="og:image" content="${BASE_URL}${imagem}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fontes/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
${preload}<style>${css}</style>
${ld ? `<script type="application/ld+json">\n${JSON.stringify(ld)}\n</script>` : ''}
</head>
<body>
${gtmNoscript()}
${pular(l)}
${topo(l, { idiomas, atual, assunto })}
<main id="conteudo">
${corpo}
</main>
${rodape(l)}
${zapFlutuante(l)}
${SCRIPT_COMUM}${scriptExtra}
</body>
</html>
`;
}
