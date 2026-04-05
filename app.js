/* =============================================
   UI SENSE CHECK — Game Logic
   ============================================= */

'use strict';

// ── Data ──────────────────────────────────────
const LLM_DATA = {
  chatgpt:  { name: 'ChatGPT',  maker: 'OpenAI',     uiClass: 'ui-chatgpt',  uiContent: buildChatGPTUI  },
  claude:   { name: 'Claude',   maker: 'Anthropic',   uiClass: 'ui-claude',   uiContent: buildClaudeUI   },
  gemini:   { name: 'Gemini',   maker: 'Google',      uiClass: 'ui-gemini',   uiContent: buildGeminiUI   },
  copilot:  { name: 'Copilot',  maker: 'Microsoft',   uiClass: 'ui-copilot',  uiContent: buildCopilotUI  },
  v0:       { name: 'v0',       maker: 'Vercel',      uiClass: 'ui-v0',       uiContent: buildV0UI       },
};

const LLM_KEYS = Object.keys(LLM_DATA);

// ── State ─────────────────────────────────────
let selectedLLM   = null;   // user's declared favorite
let shuffledOrder = [];     // randomized quiz order
let selectedCard  = null;   // the key the user picked in quiz

// ── DOM refs ──────────────────────────────────
const screens    = { select: 'screen-select', quiz: 'screen-quiz', result: 'screen-result' };
const btnToQuiz  = document.getElementById('btn-to-quiz');
const btnToResult = document.getElementById('btn-to-result');
const btnRetry   = document.getElementById('btn-retry');
const llmGrid    = document.getElementById('llm-grid');
const uiGallery  = document.getElementById('ui-gallery');

// ── Screen transitions ────────────────────────
function goTo(name) {
  const current = document.querySelector('.screen.active');
  if (current) {
    current.classList.add('exit');
    setTimeout(() => { current.classList.remove('active', 'exit'); }, 500);
  }

  setTimeout(() => {
    const next = document.getElementById(screens[name]);
    next.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, 250);
}

// ── Screen 1: LLM selection ───────────────────
llmGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.llm-btn');
  if (!btn) return;

  llmGrid.querySelectorAll('.llm-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedLLM = btn.dataset.llm;

  btnToQuiz.disabled = false;
  btnToQuiz.classList.add('pulse');
  setTimeout(() => btnToQuiz.classList.remove('pulse'), 600);
});

btnToQuiz.addEventListener('click', () => {
  if (!selectedLLM) return;
  buildQuiz();
  goTo('quiz');
});

// ── Screen 2: Quiz ────────────────────────────
function buildQuiz() {
  selectedCard = null;
  btnToResult.disabled = true;

  // Shuffle LLM order for blind test
  shuffledOrder = [...LLM_KEYS].sort(() => Math.random() - 0.5);

  uiGallery.innerHTML = '';

  shuffledOrder.forEach((key, i) => {
    const llm  = LLM_DATA[key];
    const card = document.createElement('div');
    card.className = 'ui-card';
    card.dataset.key = key;

    card.innerHTML = `
      <div class="ui-card-label">OPTION ${String.fromCharCode(65 + i)}</div>
      <div class="phone-frame ${llm.uiClass}">
        ${llm.uiContent()}
      </div>
    `;

    card.addEventListener('click', () => selectCard(key));
    uiGallery.appendChild(card);
  });
}

function selectCard(key) {
  selectedCard = key;
  uiGallery.querySelectorAll('.ui-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.key === key);
  });
  btnToResult.disabled = false;
}

btnToResult.addEventListener('click', () => {
  if (!selectedCard) return;
  buildResult();
  goTo('result');
});

// ── Screen 3: Result ──────────────────────────
function buildResult() {
  const correct = selectedCard === selectedLLM;
  const verdict = document.getElementById('result-verdict');
  const revealGrid = document.getElementById('reveal-grid');

  const pickedLLM   = LLM_DATA[selectedCard];
  const favoriteLLM = LLM_DATA[selectedLLM];

  verdict.innerHTML = '';
  verdict.className = `result-verdict verdict-${correct ? 'correct' : 'wrong'}`;

  if (correct) {
    verdict.innerHTML = `
      <span class="verdict-icon" style="color:var(--neon-lime)">◎</span>
      <div class="verdict-title">CORRECT!</div>
      <p class="verdict-detail">
        あなたの推し <strong>${favoriteLLM.name}</strong> を<br>
        ちゃんと見抜いた。センスがある。
      </p>
    `;
  } else {
    verdict.innerHTML = `
      <span class="verdict-icon" style="color:var(--neon-pink)">✕</span>
      <div class="verdict-title">WRONG</div>
      <p class="verdict-detail">
        あなたが選んだのは <strong>${pickedLLM.name}</strong>。<br>
        推しの <strong>${favoriteLLM.name}</strong> じゃなかった。<br>
        <span style="opacity:0.6">— バイアスより目が正直だったかも。</span>
      </p>
    `;
  }

  // Build reveal grid in quiz order
  revealGrid.innerHTML = '';
  shuffledOrder.forEach((key, i) => {
    const llm  = LLM_DATA[key];
    const item = document.createElement('div');
    item.className = 'reveal-item';
    if (key === selectedCard) item.classList.add('was-selected');

    const badges = [];
    if (key === selectedCard) badges.push('<span class="reveal-badge your-pick">YOUR PICK</span>');
    if (key === selectedLLM)  badges.push('<span class="reveal-badge your-choice">YOUR FAV</span>');

    item.style.animationDelay = `${0.08 * i}s`;
    item.innerHTML = `
      <div class="reveal-thumb">
        <div class="phone-frame ${llm.uiClass} reveal-thumb-inner">
          ${llm.uiContent()}
        </div>
      </div>
      <div class="reveal-info">
        <div class="reveal-name">${llm.name}</div>
        <div class="reveal-maker">${llm.maker}</div>
        ${badges.join('')}
      </div>
    `;
    revealGrid.appendChild(item);
  });
}

btnRetry.addEventListener('click', () => {
  selectedLLM   = null;
  selectedCard  = null;
  shuffledOrder = [];

  llmGrid.querySelectorAll('.llm-btn').forEach(b => b.classList.remove('selected'));
  btnToQuiz.disabled = true;

  goTo('select');
});

// ── Phone UI builders ─────────────────────────
// These return HTML strings for the placeholder UIs

function buildChatGPTUI() {
  return `
    <div class="ph-status">
      <span></span><span style="width:8px;height:8px;border-radius:50%;background:#fff;opacity:.7;display:inline-block"></span>
    </div>
    <div class="ph-header">
      <span class="ph-logo">CHAT</span>
      <span class="ph-logo-sub">POWERED BY GPT-4</span>
    </div>
    <div class="ph-input">
      <div class="ph-input-dot"></div>
      <div class="ph-input-bar"></div>
    </div>
    <div class="ph-bubbles">
      <div class="ph-bubble">
        <div class="ph-line w80"></div>
        <div class="ph-line"></div>
        <div class="ph-line" style="width:70%"></div>
      </div>
      <div class="ph-bubble right">
        <div class="ph-line" style="background:rgba(255,255,255,.5)"></div>
        <div class="ph-line" style="width:55%;background:rgba(255,255,255,.5)"></div>
      </div>
      <div class="ph-bubble">
        <div class="ph-line w80"></div>
        <div class="ph-line"></div>
      </div>
    </div>
  `;
}

function buildClaudeUI() {
  return `
    <div class="ph-status">
      <div class="ph-status-bar"><div class="ph-dot"></div><div class="ph-dot"></div><div class="ph-dot"></div></div>
    </div>
    <div class="ph-header">
      <span class="ph-wordmark">CLAUDE</span>
      <div class="ph-tagline">CONSTITUTIONAL AI</div>
    </div>
    <div class="ph-cards">
      <div class="ph-card">
        <div class="ph-card-accent"></div>
        <div class="ph-card-line"></div>
        <div class="ph-card-line"></div>
        <div class="ph-card-line short"></div>
        <div class="ph-card-btn">CONTINUE</div>
      </div>
      <div class="ph-card">
        <div class="ph-card-accent" style="background:linear-gradient(90deg,#5b9bd5,#7ab8f5)"></div>
        <div class="ph-card-line"></div>
        <div class="ph-card-line short"></div>
      </div>
      <div class="ph-card">
        <div class="ph-card-accent" style="background:linear-gradient(90deg,#8a6a9e,#b08bc8)"></div>
        <div class="ph-card-line"></div>
        <div class="ph-card-line"></div>
        <div class="ph-card-line short"></div>
      </div>
    </div>
  `;
}

function buildGeminiUI() {
  return `
    <div class="ph-status">
      <div class="ph-status-icons">
        <div class="ph-wifi"></div>
        <div style="width:6px;height:6px;background:rgba(255,255,255,0.6);border-radius:50%"></div>
      </div>
    </div>
    <div class="ph-header">
      <div class="ph-gem"></div>
      <span class="ph-wordmark">Gemini</span>
    </div>
    <div class="ph-search">
      <div class="ph-search-icon"></div>
      <div class="ph-search-bar"></div>
    </div>
    <div class="ph-chips">
      <div class="ph-chip"><div class="ph-chip-line"></div></div>
      <div class="ph-chip"><div class="ph-chip-line" style="width:24px"></div></div>
      <div class="ph-chip"><div class="ph-chip-line" style="width:36px"></div></div>
    </div>
    <div class="ph-cards">
      <div class="ph-card">
        <div class="ph-card-gradient"></div>
        <div class="ph-card-line"></div>
        <div class="ph-card-line short"></div>
      </div>
      <div class="ph-card">
        <div class="ph-card-gradient"></div>
        <div class="ph-card-line"></div>
        <div class="ph-card-line short"></div>
      </div>
    </div>
  `;
}

function buildCopilotUI() {
  return `
    <div class="ph-status">
      <div class="ph-status-time">9:41</div>
    </div>
    <div class="ph-header">
      <div class="ph-logo-shape"></div>
      <span class="ph-wordmark">Copilot</span>
    </div>
    <div class="ph-hero">
      <div class="ph-hero-line wide"></div>
      <div class="ph-hero-line mid"></div>
      <div class="ph-hero-line short"></div>
    </div>
    <div class="ph-grid">
      <div class="ph-grid-item">
        <div class="ph-grid-icon"></div>
        <div class="ph-grid-bar"></div>
        <div class="ph-grid-bar short"></div>
      </div>
      <div class="ph-grid-item">
        <div class="ph-grid-icon"></div>
        <div class="ph-grid-bar"></div>
        <div class="ph-grid-bar short"></div>
      </div>
      <div class="ph-grid-item">
        <div class="ph-grid-icon"></div>
        <div class="ph-grid-bar"></div>
        <div class="ph-grid-bar short"></div>
      </div>
    </div>
  `;
}

function buildV0UI() {
  return `
    <div class="ph-status">
      <span class="ph-status-text">9:41</span>
      <span class="ph-status-text">▮▮▮</span>
    </div>
    <div class="ph-hero-block">
      <div class="ph-hero-tag">COLLECTION 2025</div>
      <div class="ph-hero-title">BOLD<br><span class="ph-hero-accent">DESIGN</span><br>ZERO</div>
      <div class="ph-hero-btn">EXPLORE →</div>
    </div>
    <div class="ph-list">
      <div class="ph-list-item">
        <div class="ph-list-num">01</div>
        <div class="ph-list-lines">
          <div class="ph-list-bar"></div>
          <div class="ph-list-bar short"></div>
        </div>
        <div class="ph-list-tag">NEW</div>
      </div>
      <div class="ph-list-item">
        <div class="ph-list-num">02</div>
        <div class="ph-list-lines">
          <div class="ph-list-bar"></div>
          <div class="ph-list-bar short"></div>
        </div>
        <div class="ph-list-tag">HOT</div>
      </div>
      <div class="ph-list-item">
        <div class="ph-list-num">03</div>
        <div class="ph-list-lines">
          <div class="ph-list-bar"></div>
          <div class="ph-list-bar short"></div>
        </div>
        <div class="ph-list-tag">—</div>
      </div>
    </div>
  `;
}
