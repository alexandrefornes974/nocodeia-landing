/* Modelo de site da Nocodeia: empresa fictícia (Cantina Nonna Lia).
   Página estática primeiro: tudo funciona sem este arquivo, menos a comanda (que monta a mensagem).
   Movimento: GSAP + ScrollTrigger + Lenis, cópias locais em vendor/. Sem movimento com "reduzir movimento". */
(function () {
  "use strict";
  var WHATSAPP_DEMO = "5511967886969"; // WhatsApp da Nocodeia (neste modelo as mensagens vão para a agência)
  var doc = document.documentElement;

  /* ---------- comanda: reservar mesa e pedir para casa ---------- */
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var selDia = document.getElementById("r-dia");
  (function preencherDias() {
    var hoje = new Date();
    for (var i = 0, n = 0; n < 18 && i < 30; i++) {
      var d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i);
      if (d.getDay() === 1) continue; // segunda a casa fecha
      var dd = ("0" + d.getDate()).slice(-2), mm = ("0" + (d.getMonth() + 1)).slice(-2);
      var rot = (i === 0 ? "hoje, " : i === 1 ? "amanhã, " : "") + DIAS[d.getDay()] + ", " + dd + "/" + mm;
      var o = document.createElement("option"); o.value = rot; o.textContent = rot; selDia.appendChild(o); n++;
    }
  })();

  function val(id) { var el = document.getElementById(id); if (!el) return ""; return (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? el.value : el.textContent).trim(); }
  function num(id) { return parseInt(document.getElementById(id).textContent, 10) || 0; }

  function msgReserva() {
    var linhas = ["Olá, Cantina Nonna Lia! Quero reservar uma mesa."];
    linhas.push("Dia: " + (val("r-dia") || "(escolha o dia)"));
    linhas.push("Horário: " + (val("r-hora") || "(escolha o horário)"));
    linhas.push("Pessoas: " + num("r-pessoas"));
    linhas.push("Nome: " + (val("r-nome") || "(seu nome)"));
    if (val("r-obs")) linhas.push("Observação: " + val("r-obs"));
    return linhas.join("\n");
  }
  function msgPedido() {
    var itens = [];
    [["q-lasanha", "lasanha", "lasanhas"], ["q-massa", "massa", "massas"], ["q-pizza", "pizza", "pizzas"]].forEach(function (x) {
      var q = num(x[0]); if (q) itens.push(q + " " + (q > 1 ? x[2] : x[1]));
    });
    var linhas = ["Olá, Cantina Nonna Lia! Quero pedir para entrega."];
    linhas.push("Pedido: " + (itens.length ? itens.join(", ") : "(escolha os itens)"));
    linhas.push("Endereço: " + (val("p-end") || "(seu endereço)"));
    var pag = val("p-pag"); linhas.push("Pagamento: " + pag + (pag === "Dinheiro" && val("p-troco") ? " (troco para " + val("p-troco") + ")" : ""));
    linhas.push("Nome: " + (val("p-nome") || "(seu nome)"));
    if (val("p-obs")) linhas.push("Observações: " + val("p-obs"));
    linhas.push("Taxa de entrega: R$ 8 (a cantina responde com o total)");
    return linhas.join("\n");
  }
  function atualizar() {
    document.getElementById("r-msg").textContent = msgReserva();
    document.getElementById("p-msg").textContent = msgPedido();
  }
  document.querySelectorAll("#p-reserva input, #p-reserva select, #p-pedido input, #p-pedido select, #p-pedido textarea").forEach(function (el) {
    el.addEventListener("input", atualizar); el.addEventListener("change", atualizar);
  });
  document.querySelectorAll("[data-mais],[data-menos]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-mais") || b.getAttribute("data-menos");
      var out = document.getElementById(id), v = parseInt(out.textContent, 10) || 0;
      var min = id === "r-pessoas" ? 1 : 0, max = id === "r-pessoas" ? 30 : 20;
      v = b.hasAttribute("data-mais") ? Math.min(max, v + 1) : Math.max(min, v - 1);
      out.textContent = v; atualizar();
    });
  });
  function abrirWhats(texto) {
    window.open("https://wa.me/" + WHATSAPP_DEMO + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
  }
  function erro(id, texto) { var e = document.getElementById(id); e.textContent = texto; e.hidden = !texto; }
  document.getElementById("p-reserva").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var falta = [];
    if (!val("r-dia")) falta.push("o dia"); if (!val("r-hora")) falta.push("o horário"); if (!val("r-nome")) falta.push("o seu nome");
    if (falta.length) { erro("r-erro", "Falta escolher " + falta.join(", ") + "."); return; }
    erro("r-erro", ""); abrirWhats(msgReserva());
  });
  document.getElementById("p-pedido").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var falta = [];
    if (!num("q-lasanha") && !num("q-massa") && !num("q-pizza")) falta.push("pelo menos um item");
    if (!val("p-end")) falta.push("o endereço"); if (!val("p-nome")) falta.push("o seu nome");
    if (falta.length) { erro("p-erro", "Falta " + falta.join(", ") + "."); return; }
    erro("p-erro", ""); abrirWhats(msgPedido());
  });
  document.getElementById("p-limpar").addEventListener("click", function () {
    ["q-lasanha", "q-massa", "q-pizza"].forEach(function (id) { document.getElementById(id).textContent = "0"; });
    ["p-end", "p-troco", "p-nome", "p-obs"].forEach(function (id) { document.getElementById(id).value = ""; });
    erro("p-erro", ""); atualizar();
  });

  var abas = document.querySelectorAll("[data-aba]");
  function mostrarAba(qual, foco) {
    abas.forEach(function (b) {
      var ativa = b.getAttribute("data-aba") === qual;
      b.setAttribute("aria-selected", ativa); b.tabIndex = ativa ? 0 : -1;
      document.getElementById("p-" + b.getAttribute("data-aba")).hidden = !ativa;
      if (ativa && foco) b.focus();
    });
    document.querySelectorAll("[data-fundo]").forEach(function (img) { img.classList.toggle("fora", img.getAttribute("data-fundo") !== qual); });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  abas.forEach(function (b) {
    b.addEventListener("click", function () { mostrarAba(b.getAttribute("data-aba")); });
    b.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { mostrarAba(b.getAttribute("data-aba") === "reserva" ? "pedido" : "reserva", true); e.preventDefault(); }
    });
  });
  atualizar();

  /* ---------- topo e botão fixo ---------- */
  var topo = document.getElementById("topo"), fixo = document.getElementById("fixo");
  var naAbertura = true, naComanda = false, noFim = false, naLasanha = false;
  function estadoFixo() { fixo.classList.toggle("oculto", naAbertura || naComanda || noFim || naLasanha); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { naAbertura = e[0].isIntersecting; topo.classList.toggle("cheio", !naAbertura); estadoFixo(); }, { threshold: 0.35 }).observe(document.getElementById("abertura"));
    new IntersectionObserver(function (e) { naComanda = e[0].isIntersecting; estadoFixo(); }, { threshold: 0.05 }).observe(document.querySelector(".comanda"));
    new IntersectionObserver(function (e) { noFim = e[0].isIntersecting; estadoFixo(); }).observe(document.querySelector(".rodape"));
    new IntersectionObserver(function (e) { naLasanha = e[0].isIntersecting; estadoFixo(); }, { threshold: 0.6 }).observe(document.querySelector(".pilha"));
  }
  estadoFixo();

  /* ---------- movimento ---------- */
  var reduz = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis = null;
  function irPara(alvo) {
    if (lenis) lenis.scrollTo(alvo, { offset: 0, duration: 1.2 });
    else alvo.scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href"), alvo = id.length > 1 && document.querySelector(id);
      if (!alvo) return;
      e.preventDefault();
      var aba = a.getAttribute("data-abre"); if (aba) mostrarAba(aba);
      irPara(alvo);
    });
  });

  if (reduz || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  doc.classList.add("has-motion");
  var celular = matchMedia("(max-width: 860px)").matches;

  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* títulos que se revelam por palavra (nunca o da primeira tela) */
  gsap.utils.toArray("[data-split]").forEach(function (el) {
    var txt = el.textContent; el.setAttribute("aria-label", txt.trim()); el.textContent = "";
    txt.split(/(\s+)/).forEach(function (p) {
      if (!p.trim()) { el.appendChild(document.createTextNode(p)); return; }
      var m = document.createElement("span"), w = document.createElement("span");
      m.className = "mask"; m.setAttribute("aria-hidden", "true"); w.className = "w"; w.textContent = p; m.appendChild(w); el.appendChild(m);
    });
    gsap.from(el.querySelectorAll(".w"), { yPercent: 110, opacity: 0, duration: 0.95, ease: "power4.out", stagger: 0.05,
      scrollTrigger: { trigger: el, start: "top 82%", once: true } });
  });

  /* CENA 1: a palavra cresce até a foto tomar a tela */
  var ab = document.querySelector(".abertura"), st = ab.querySelector(".ab-stencil");
  function origem() {
    try {
      var t = st.querySelector("mask text"), e = t.getExtentOfChar(1); // o "o": a lateral do bojo é grossa
      st.style.transformOrigin = (e.x + e.width * 0.13) + "px " + (e.y + e.height * 0.57) + "px";
    } catch (err) { st.style.transformOrigin = "30% 55%"; }
  }
  origem();
  gsap.set(".ab-foto img", { y: 0, x: 0, yPercent: -18, scale: 1.3 });
  var tl1 = gsap.timeline({ scrollTrigger: { trigger: ab, start: "top top", end: function () { return "+=" + innerHeight * (celular ? 0.9 : 1.3); },
    scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: origem } });
  tl1.to(".ab-teto", { autoAlpha: 0, duration: 0.3, ease: "none" }, 0.05)
     .fromTo(".ab-foto img", { y: 0, yPercent: -18, scale: 1.3 }, { y: 0, yPercent: 0, scale: 1, duration: 0.5, ease: "none" }, 0)
     .to(st, { scale: 16, duration: 1, ease: "power2.in" }, 0)
     .to(".ab-texto", { yPercent: 25, autoAlpha: 0, duration: 0.3, ease: "none" }, 0.5)
     .to(st, { autoAlpha: 0, duration: 0.22, ease: "none" }, 0.78);

  /* CENA 2: a lasanha em camadas (assinatura) */
  var camadas = gsap.utils.toArray(".camada"), caps = gsap.utils.toArray(".capitulos li");
  gsap.set(camadas, { autoAlpha: 0, y: -90, xPercent: function (i) { return i % 2 ? 35 : -35; } });
  gsap.set(caps, { autoAlpha: function (i) { return celular ? (i === 0 ? 0 : 0) : 0.16; } });
  var tl2 = gsap.timeline({ scrollTrigger: { trigger: ".las-fixa", start: "top top", end: function () { return "+=" + innerHeight * (celular ? 2.6 : 3.2); },
    scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
  camadas.forEach(function (c, i) {
    var t = i * 1.1;
    tl2.to(c, { autoAlpha: 1, y: 0, xPercent: 0, duration: 1, ease: "power2.out" }, t)
       .to(caps[i], { autoAlpha: 1, duration: celular ? 0.3 : 0.5, ease: "none" }, t + (celular ? 0.45 : 0.35));
    if (i > 0) tl2.to(caps[i - 1], { autoAlpha: celular ? 0 : 0.42, duration: celular ? 0.25 : 0.4, ease: "none" }, t + (celular ? 0.1 : 0.3));
  });
  tl2.to({}, { duration: 0.5 })
     .to(".las-fatia", { clipPath: "inset(0% 0% 0% 0%)", webkitClipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "none" })
     .fromTo(".las-fatia img", { scale: 1.18 }, { scale: 1, duration: 1.8, ease: "none" }, "<")
     .to({}, { duration: 0.6 });

  /* CENA 3: a massa corre para o lado */
  var trilho = document.querySelector(".trilho");
  function dist() { return Math.max(0, trilho.scrollWidth - innerWidth); }
  var faixa = gsap.to(trilho, { x: function () { return -dist(); }, ease: "none",
    scrollTrigger: { trigger: ".massa", start: "top top", end: function () { return "+=" + dist(); }, scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
  gsap.utils.toArray(".quadro img").forEach(function (img) {
    gsap.fromTo(img, { scale: 1.14 }, { scale: 1, ease: "none",
      scrollTrigger: { trigger: img.parentNode, containerAnimation: faixa, start: "left right", end: "right left", scrub: true } });
  });
  gsap.utils.toArray(".quadro .leg").forEach(function (leg) {
    gsap.from(leg, { y: 36, autoAlpha: 0, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: leg.parentNode, containerAnimation: faixa, start: "left 60%", toggleActions: "play none none reverse" } });
  });

  /* CENA 4: a foto abre por recorte e a comanda sobe */
  gsap.fromTo(".cm-fundo", { clipPath: "inset(14% 10% 14% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none",
    scrollTrigger: { trigger: "#comanda", start: "top 90%", end: "top 15%", scrub: 1 } });

  /* revelação de grupo */
  gsap.set("[data-reveal]", { y: 36 });
  ScrollTrigger.batch("[data-reveal]", { start: "top 86%", once: true,
    onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, ease: "power4.out" }); } });

  /* CENA 5: contadores até os números reais (o número final já está no HTML) */
  gsap.utils.toArray("[data-conta]").forEach(function (el) {
    var alvo = +el.getAttribute("data-conta"), semPonto = el.hasAttribute("data-sem-ponto"), o = { v: semPonto ? 1900 : 0 };
    gsap.to(o, { v: alvo, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true },
      onUpdate: function () { var v = Math.round(o.v); el.textContent = semPonto ? String(v) : v.toLocaleString("pt-BR"); } });
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { origem(); ScrollTrigger.refresh(); });
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
