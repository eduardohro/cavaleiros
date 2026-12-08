// ===== CONFIGURAÇÃO: troque pelo WhatsApp da loja (DDI + DDD + número, só dígitos) =====
const WHATSAPP = "5594993055712";

// ===== Catálogo: para adicionar/remover produtos, edite só esta lista =====
const produtos = [
  { id: "kit", nome: "Kit uniforme personalizado", cat: "Uniformes", preco: 250, img: "kit", desc: "Kit desenvolvido pela loja, com uniformes para todo o time e também para os reservas." },
  { id: "camisas", nome: "Camisas de time/seleção", cat: "Uniformes", preco: 200, img: "camisas", desc: "Camisas de todos os tamanhos, times e marcas." },
  { id: "bermudas", nome: "Bermudas", cat: "Uniformes", preco: 60, img: "bermuda", desc: "Bermudas de todos os tamanhos, times, cores e marcas." },
  { id: "meioes", nome: "Par de meiões", cat: "Uniformes", preco: 25, img: "meias", desc: "Meiões de todos os tamanhos, times, cores e marcas." },
  { id: "chuteiras", nome: "Chuteiras", cat: "Calçados", preco: 200, img: "chuteira", desc: "Chuteiras de todos os tamanhos, cores e marcas." },
  { id: "bolas", nome: "Bolas", cat: "Bolas", preco: 100, img: "bola", desc: "Bolas de todos os tamanhos, cores e marcas." },
  { id: "caneleiras", nome: "Par de caneleiras", cat: "Acessórios", preco: 30, img: "caneleiras", desc: "Caneleiras de todos os tamanhos, times, cores e marcas." },
  { id: "luvas", nome: "Par de luvas", cat: "Acessórios", preco: 80, img: "luvas", desc: "Luvas de todos os tamanhos, times, cores e marcas." },
  { id: "bones", nome: "Bonés", cat: "Acessórios", preco: 15, img: "bone", desc: "Bonés de todos os tamanhos, times, cores e marcas." },
  { id: "canecas", nome: "Canecas de time/seleção", cat: "Acessórios", preco: 35, img: "caneca", desc: "Canecas de todos os tamanhos, times, cores e marcas." }
];

const BASE = document.body.dataset.base || "";
const $ = s => document.querySelector(s);
const on = (s, ev, fn) => { const el = $(s); if (el) el.addEventListener(ev, fn); };
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const load = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (e) { return def; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let cart = load("cav-cart", {}), favs = load("cav-favs", []), cat = "Todos", q = "";

// ===== Catálogo, busca e filtros =====
const cardHTML = p => `
    <article class="pcard">
      <button class="fav ${favs.includes(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Favoritar ${p.nome}"><i class="fas fa-heart"></i></button>
      <div class="pimg"><img src="${BASE}imagens/produtos/${p.img}.webp" alt="${p.nome}" loading="lazy" width="480" height="480"></div>
      <div class="pbody"><span class="pcat">${p.cat}</span><h3>${p.nome}</h3><p>${p.desc}</p>
        <div class="pfoot"><strong>${brl(p.preco)}</strong><button class="btn primary sm" data-add="${p.id}"><i class="fas fa-cart-plus"></i> Adicionar</button></div></div>
    </article>`;
const cats = ["Todos", ...new Set(produtos.map(p => p.cat)), "Favoritos"];
const paramCat = new URLSearchParams(location.search).get("cat");
if (paramCat && cats.includes(paramCat)) cat = paramCat;
function renderCats() {
  if (!$("#cats")) return;
  $("#cats").innerHTML = cats.map(c => `<button class="${c === cat ? "on" : ""}" data-c="${c}">${c === "Favoritos" ? '<i class="fas fa-heart"></i> ' : ""}${c}</button>`).join("");
}
function renderGrid() {
  const g = $("#grid"), d = $("#destaques");
  if (d) d.innerHTML = ["kit", "camisas", "chuteiras", "bolas"].map(id => cardHTML(produtos.find(p => p.id === id))).join("");
  if (!g) return;
  const list = produtos.filter(p =>
    (cat === "Todos" || (cat === "Favoritos" ? favs.includes(p.id) : p.cat === cat)) &&
    (p.nome + " " + p.desc + " " + p.cat).toLowerCase().includes(q));
  g.innerHTML = list.map(cardHTML).join("");
  $("#vazio").hidden = list.length > 0;
}
on("#busca", "input", e => { q = e.target.value.trim().toLowerCase(); renderGrid(); });
on("#cats", "click", e => { const b = e.target.closest("[data-c]"); if (b) { cat = b.dataset.c; renderCats(); renderGrid(); } });
document.addEventListener("click", e => {
  const a = e.target.closest("[data-add]"), f = e.target.closest("[data-fav]");
  if (a) { cart[a.dataset.add] = (cart[a.dataset.add] || 0) + 1; save("cav-cart", cart); renderCart(); toggleCart(true); }
  if (f) { const id = f.dataset.fav; favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id]; save("cav-favs", favs); renderGrid(); }
});

// ===== Carrinho =====
const total = () => Object.entries(cart).reduce((s, [id, n]) => s + n * produtos.find(p => p.id === id).preco, 0);
function renderCart() {
  cart = Object.fromEntries(Object.entries(cart).filter(([id, n]) => n > 0 && produtos.some(p => p.id === id)));
  const ids = Object.keys(cart);
  $("#cart-count").textContent = ids.reduce((s, id) => s + cart[id], 0);
  $("#items").innerHTML = ids.length ? ids.map(id => { const p = produtos.find(x => x.id === id); return `
    <div class="item"><img src="${BASE}imagens/produtos/${p.img}.webp" alt="${p.nome}"><div><h4>${p.nome}</h4><span>${brl(p.preco)}</span>
      <div class="qty"><button data-q="${id}" data-d="-1" aria-label="Diminuir">−</button><b>${cart[id]}</b><button data-q="${id}" data-d="1" aria-label="Aumentar">+</button></div></div>
      <button class="rm" data-rm="${id}" aria-label="Remover ${p.nome}"><i class="fas fa-trash"></i></button></div>`; }).join("")
    : '<p class="empty">Seu carrinho está vazio.</p>';
  $("#total").textContent = brl(total());
  $("#checkout").disabled = !ids.length;
  save("cav-cart", cart);
}
$("#items").addEventListener("click", e => {
  const b = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]");
  if (b) cart[b.dataset.q] += +b.dataset.d;
  if (r) delete cart[r.dataset.rm];
  renderCart();
});
function toggleCart(open) {
  $("#drawer").classList.toggle("open", open); $("#overlay").classList.toggle("on", open);
  $("#drawer").setAttribute("aria-hidden", !open);
}
$("#btn-cart").onclick = () => toggleCart(true);
$("#close-cart").onclick = $("#overlay").onclick = () => toggleCart(false);
addEventListener("keydown", e => { if (e.key === "Escape") toggleCart(false); });
const zap = txt => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
$("#checkout").onclick = () => {
  const linhas = Object.entries(cart).map(([id, n]) => { const p = produtos.find(x => x.id === id); return `${n}x ${p.nome} - ${brl(n * p.preco)}`; });
  zap(`Olá! Gostaria de fazer o seguinte pedido na Cavaleiros do Futebol:\n\n${linhas.join("\n")}\n\nTotal: ${brl(total())}\n\nGostaria de confirmar a disponibilidade.`);
};

// ===== Orçamento de uniformes (envia pelo WhatsApp) =====
on("#form-uni", "submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  zap(`Olá! Quero um orçamento de uniformes na Cavaleiros do Futebol:\n\nEquipe: ${d.equipe}\nJogadores: ${d.qtd}\nKit: ${d.tipo}\nCores: ${d.cores || "a definir"}\nNomes e números: ${d.lista || "a definir"}\nObservações: ${d.obs || "-"}`);
});

// ===== Contato (envia pelo WhatsApp) =====
on("#form-contato", "submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  zap(`Olá! Meu nome é ${d.nome}.\nAssunto: ${d.assunto}\n\n${d.msg}`);
});

// ===== Menu, header, ano, animação =====
const header = $("#header"), nav = $("#nav");
addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 30));
$("#burger").onclick = () => nav.classList.toggle("open");
nav.querySelectorAll("a").forEach(a => a.onclick = () => nav.classList.remove("open"));
$("#ano").textContent = new Date().getFullYear();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } }), { threshold: 0.08 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

renderCats(); renderGrid(); renderCart();
