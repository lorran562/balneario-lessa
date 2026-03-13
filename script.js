/* ══════════════════════════════════════════
   BALNEÁRIO LESSA — JavaScript
══════════════════════════════════════════ */

// ── Estado global ──
let qty = 2;
let espacoSelecionado = { nome: 'Entrada Geral', preco: 25, porPessoa: true };
let adicionais = 0;

// ── LOADER ──
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    document.querySelectorAll('.reveal').forEach(el => {
      if (isInViewport(el)) el.classList.add('visible');
    });
    animateHeroCounters();
  }, 1200);
});

// ── HEADER scroll ──
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

// ── PARALLAX hero ──
window.addEventListener('scroll', () => {
  const heroImg = document.getElementById('heroImg');
  if (heroImg) {
    heroImg.style.transform = `scale(1.08) translateY(${window.scrollY * 0.3}px)`;
  }
});

// ── INTERSECTION OBSERVER animações ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      // Contador se tiver data-count
      const countEl = e.target.querySelector('[data-count]');
      if (countEl) animateCount(countEl);
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

function isInViewport(el) {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom >= 0;
}

// ── CONTADOR hero ──
function animateHeroCounters() {
  document.querySelectorAll('.hstat-n[data-count]').forEach(el => animateCount(el));
}

function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  const isDecimal = target % 1 !== 0;
  const duration = 2000;
  const steps = 60;
  let current = 0;
  const increment = target / steps;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    if (isDecimal) {
      el.textContent = current.toFixed(1) + (target === 4.9 ? '★' : '');
    } else {
      el.textContent = Math.floor(current).toLocaleString('pt-BR') + (target === 15 ? '' : target >= 1000 ? '+' : '');
    }
  }, duration / steps);
}

// ── QUANTIDADE reserva ──
function changeQty(delta) {
  qty = Math.max(1, Math.min(50, qty + delta));
  document.getElementById('qtyDisplay').textContent = qty;
  calcPreco();
}

// ── SELEÇÃO espaço ──
function selectEspaco(el, nome, preco) {
  document.querySelectorAll('.espaco-opt').forEach(e => e.classList.remove('selected'));
  el.classList.add('selected');
  const porPessoa = preco <= 50;
  espacoSelecionado = { nome, preco, porPessoa };
  calcPreco();
}

// ── CÁLCULO preço ──
function calcPreco() {
  // Base
  let base = espacoSelecionado.porPessoa
    ? espacoSelecionado.preco * qty
    : espacoSelecionado.preco;

  // Adicionais
  const checks = document.querySelectorAll('.adicional-check input');
  const addPrecos = [40, 60, 35];
  let totalAdicionais = 0;
  checks.forEach((c, i) => {
    if (c.checked) totalAdicionais += addPrecos[i] * qty;
  });

  const total = base + totalAdicionais;

  document.getElementById('precoDescricao').textContent =
    espacoSelecionado.porPessoa
      ? `${espacoSelecionado.nome} × ${qty} pessoa${qty > 1 ? 's' : ''}`
      : `${espacoSelecionado.nome}`;

  document.getElementById('precoBase').textContent = `R$ ${base.toFixed(2).replace('.',',')}`;

  const rowAd = document.getElementById('precoAdicionaisRow');
  if (totalAdicionais > 0) {
    rowAd.style.display = 'flex';
    document.getElementById('precoAdicionais').textContent = `R$ ${totalAdicionais.toFixed(2).replace('.',',')}`;
  } else {
    rowAd.style.display = 'none';
  }

  document.getElementById('precoTotal').textContent = `R$ ${total.toFixed(2).replace('.',',')}`;

  // Salvar total para o PIX
  window._totalReserva = total;
  window._descReserva  = `${espacoSelecionado.nome} × ${qty} pessoa${qty > 1 ? 's' : ''}`;
}

// ── MODAL PIX ──
function abrirPix() {
  const data = document.getElementById('resData').value;
  if (!data) {
    alert('Por favor, selecione uma data para a visita!');
    return;
  }
  document.getElementById('pixDescricao').textContent = window._descReserva || 'Entrada Geral × 2 pessoas';
  document.getElementById('pixValor').textContent = `R$ ${(window._totalReserva || 50).toFixed(2).replace('.',',')}`;
  gerarQRCode();
  document.getElementById('pixModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function fecharPix() {
  document.getElementById('pixModal').classList.remove('active');
  document.body.style.overflow = '';
}

// ── QR CODE visual ──
function gerarQRCode() {
  const grid = document.getElementById('qrGrid');
  grid.innerHTML = '';
  // Padrão visual de QR code simulado
  const pattern = [];
  for (let i = 0; i < 441; i++) pattern.push(Math.random() > 0.5);
  // Adicionar cantos fixos (finder patterns)
  const corners = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) corners.push(r * 21 + c);
  for (let r = 0; r < 7; r++) for (let c = 14; c < 21; c++) corners.push(r * 21 + c);
  for (let r = 14; r < 21; r++) for (let c = 0; c < 7; c++) corners.push(r * 21 + c);
  corners.forEach(i => pattern[i] = true);
  // Borda interna branca
  for (let r = 1; r < 6; r++) for (let c = 1; c < 6; c++) {
    if (r !== 3 || c !== 3) { pattern[r*21+c] = false; pattern[r*21+(c+14)] = false; pattern[(r+14)*21+c] = false; }
  }
  // Centro dos cantos
  [2*21+2, 2*21+18, 18*21+2].forEach(i => pattern[i] = true);

  pattern.forEach(dark => {
    const cell = document.createElement('div');
    cell.className = 'qr-cell' + (dark ? ' dark' : '');
    grid.appendChild(cell);
  });
}

// ── COPIAR chave PIX ──
function copiarChave() {
  const key = document.getElementById('pixKey').textContent;
  navigator.clipboard.writeText(key).then(() => {
    const btn = document.querySelector('.btn-copiar');
    btn.textContent = '✅ Copiado!';
    setTimeout(() => btn.textContent = '📋 Copiar', 2000);
  });
}

// ── ENVIO whatsapp formulário contato ──
function enviarWA() {
  const nome    = document.querySelector('.cform-group input[type="text"]').value || 'Visitante';
  const tel     = document.querySelector('.cform-group input[type="tel"]').value || '';
  const assunto = document.querySelector('.cform-group select').value;
  const msg     = document.querySelector('.cform-group textarea').value || '';
  const texto   = encodeURIComponent(`Olá! Meu nome é *${nome}*.\n📋 Assunto: ${assunto}\n📞 Contato: ${tel}\n\n${msg}`);
  window.open(`https://wa.me/5569999999999?text=${texto}`, '_blank');
}

// ── HAMBURGER menu ──
let navOpen = false;
function toggleNav() {
  navOpen = !navOpen;
  const nav = document.getElementById('navLinks');
  if (navOpen) {
    nav.style.cssText = `
      display: flex; flex-direction: column; position: fixed;
      top: 65px; left: 0; right: 0; background: rgba(26,74,46,.98);
      backdrop-filter: blur(12px); padding: 2rem;
      gap: 1.5rem; z-index: 499;
      box-shadow: 0 8px 30px rgba(0,0,0,.3);
      border-bottom: 1px solid rgba(255,255,255,.1);
    `;
  } else {
    nav.style.display = '';
    nav.removeAttribute('style');
  }
}

// Fechar nav ao clicar num link
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    if (navOpen) toggleNav();
  });
});

// ── INICIALIZAR ──
document.addEventListener('DOMContentLoaded', () => {
  // Definir data mínima como hoje
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('resData');
  if (dateInput) {
    dateInput.min = today;
    dateInput.value = today;
  }
  calcPreco();
});
