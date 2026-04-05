'use strict'

// ===== Data =====
const LLM_DATA = {
  chatgpt: {
    name: 'ChatGPT',
    color: '#888',
    dot: '#aaa',
    uiClass: 'ui-chatgpt',
    uiHTML: `
      <div class="ui-chatgpt">
        <div class="cg-logo"></div>
        <div class="cg-title">Welcome back</div>
        <div class="cg-field"><span>Email address</span></div>
        <div class="cg-field"><span>Password</span></div>
        <div class="cg-btn"><span>CONTINUE</span></div>
        <div class="cg-divider"><span>OR</span></div>
        <div class="cg-social">
          <div class="cg-social-btn"><span>Google</span></div>
          <div class="cg-social-btn"><span>Apple</span></div>
        </div>
      </div>
    `,
  },
  claude: {
    name: 'Claude',
    color: '#e07b54',
    dot: '#c45a35',
    uiClass: 'ui-claude',
    uiHTML: `
      <div class="ui-claude">
        <div class="cl-logo"></div>
        <div class="cl-title">おかえりなさい</div>
        <div class="cl-sub">ログインして続ける</div>
        <div class="cl-field"><span>メールアドレス</span></div>
        <div class="cl-field"><span>パスワード</span></div>
        <div class="cl-btn"><span>ログイン</span></div>
        <div class="cl-link">アカウントを作成する</div>
        <div class="cl-footer">© Anthropic, PBC</div>
      </div>
    `,
  },
  gemini: {
    name: 'Gemini',
    color: '#a78bfa',
    dot: '#7c3aed',
    uiClass: 'ui-gemini',
    uiHTML: `
      <div class="ui-gemini">
        <div class="gm-star"></div>
        <div class="gm-title">Sign in to Gemini</div>
        <div class="gm-field"><span>Email</span></div>
        <div class="gm-field"><span>Password</span></div>
        <div class="gm-btn"><span>SIGN IN</span></div>
        <div class="gm-divider"><span>or continue with</span></div>
        <div class="gm-social">
          <div class="gm-social-item"><span>G</span></div>
          <div class="gm-social-item"><span>🍎</span></div>
          <div class="gm-social-item"><span>f</span></div>
        </div>
      </div>
    `,
  },
  copilot: {
    name: 'Copilot',
    color: '#0078d4',
    dot: '#00bcf2',
    uiClass: 'ui-copilot',
    uiHTML: `
      <div class="ui-copilot">
        <div class="cp-logo"></div>
        <div class="cp-title">Microsoft Sign In</div>
        <div class="cp-field"><span>Work email</span></div>
        <div class="cp-field"><span>Password</span></div>
        <div class="cp-btn"><span>SIGN IN</span></div>
        <div class="cp-link">Forgot password?</div>
        <div class="cp-tags">
          <div class="cp-tag">Secure</div>
          <div class="cp-tag">Enterprise</div>
          <div class="cp-tag">SSO Ready</div>
        </div>
      </div>
    `,
  },
  v0: {
    name: 'v0',
    color: '#111',
    dot: '#06d6a0',
    uiClass: 'ui-v0',
    uiHTML: `
      <div class="ui-v0">
        <div class="v0-header">
          <div class="v0-dot r"></div>
          <div class="v0-dot y"></div>
          <div class="v0-dot g"></div>
        </div>
        <div class="v0-title">LOGIN</div>
        <div class="v0-line"></div>
        <div class="v0-field"><span>username@email.com</span></div>
        <div class="v0-field"><span>••••••••</span></div>
        <div class="v0-btn"><span>ENTER →</span></div>
        <div class="v0-accent-bar"></div>
        <div class="v0-tags">
          <div class="v0-tag filled">v0</div>
          <div class="v0-tag">VERCEL</div>
          <div class="v0-tag">NEXT.JS</div>
        </div>
      </div>
    `,
  },
}

// ===== State =====
let state = {
  selectedLLM: null,
  chosenIndex: null,
  shuffledLLMs: [],
}

// ===== DOM Helpers =====
function getEl(id) {
  return document.getElementById(id)
}

function showScreen(nextId) {
  const current = document.querySelector('.screen.active')
  const next = document.getElementById(nextId)

  if (!next || next === current) return

  if (current) {
    current.classList.remove('active')
    current.classList.add('exit')
    current.addEventListener('transitionend', () => {
      current.classList.remove('exit')
    }, { once: true })
  }

  next.scrollTop = 0
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      next.classList.add('active')
    })
  })
}

// ===== Screen 1: LLM Selection =====
function initSelectScreen() {
  const cards = document.querySelectorAll('.llm-card')
  cards.forEach(card => {
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('selected'))
      card.classList.add('selected')
      state = { ...state, selectedLLM: card.dataset.llm }

      setTimeout(() => {
        buildCompareScreen()
        showScreen('screen-compare')
      }, 350)
    })
  })
}

// ===== Screen 2: Compare =====
function shuffleArray(arr) {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = result[i]
    result[i] = result[j]
    result[j] = temp
  }
  return result
}

function buildCompareScreen() {
  const grid = getEl('phones-grid')
  const llmKeys = Object.keys(LLM_DATA)
  state = { ...state, shuffledLLMs: shuffleArray(llmKeys), chosenIndex: null }

  grid.innerHTML = ''

  state.shuffledLLMs.forEach((llmKey, index) => {
    const llm = LLM_DATA[llmKey]
    const item = document.createElement('div')
    item.className = 'phone-item'
    item.dataset.index = index

    item.innerHTML = `
      <div class="phone-frame">
        <div class="phone-notch"></div>
        <div class="phone-ui">${llm.uiHTML}</div>
      </div>
      <span class="phone-label">UI #${index + 1}</span>
    `

    item.addEventListener('click', () => onPhoneChosen(index, item))
    grid.appendChild(item)
  })
}

function onPhoneChosen(index, itemEl) {
  document.querySelectorAll('.phone-item').forEach(el => el.classList.remove('chosen'))
  itemEl.classList.add('chosen')
  state = { ...state, chosenIndex: index }

  setTimeout(() => {
    buildResultScreen()
    showScreen('screen-result')
  }, 400)
}

// ===== Screen 3: Result =====
function buildResultScreen() {
  const { selectedLLM, chosenIndex, shuffledLLMs } = state
  const chosenLLMKey = shuffledLLMs[chosenIndex]
  const isCorrect = chosenLLMKey === selectedLLM

  const selectedLLMIndex = shuffledLLMs.indexOf(selectedLLM)

  const content = getEl('result-content')

  const revealItems = shuffledLLMs.map((key, i) => {
    const llm = LLM_DATA[key]
    const isChosen = i === chosenIndex
    const isSelectedLLM = key === selectedLLM

    const tags = []
    if (isChosen) tags.push('<span class="reveal-tag your-pick">あなたが選択</span>')
    if (isSelectedLLM) tags.push('<span class="reveal-tag correct">あなたが予想</span>')

    return `
      <div class="reveal-item${isChosen ? ' is-chosen' : ''}${isSelectedLLM ? ' is-correct-answer' : ''}">
        <div class="reveal-dot" style="background:${llm.dot}"></div>
        <span class="reveal-name">${llm.name}</span>
        <div class="reveal-tags">${tags.join('')}</div>
      </div>
    `
  }).join('')

  const resultHTML = `
    <div class="result-badge">${isCorrect ? '🎉' : '😅'}</div>
    <div class="result-title ${isCorrect ? 'correct' : 'incorrect'}">
      ${isCorrect ? '正解！' : '不正解'}
    </div>
    <p class="result-message">
      ${isCorrect
        ? `さすが！あなたが選んだUI #${chosenIndex + 1} は、予想通り <strong>${LLM_DATA[selectedLLM].name}</strong> が生成したものです。`
        : `あなたが選んだUI #${chosenIndex + 1} は <strong>${LLM_DATA[chosenLLMKey].name}</strong> が生成したものでした。<br>${LLM_DATA[selectedLLM].name} は UI #${selectedLLMIndex + 1} でした。`
      }
    </p>
    <div class="result-reveal">
      <div class="result-reveal-title">各UIの正体</div>
      <div class="reveal-list">${revealItems}</div>
    </div>
  `

  content.innerHTML = resultHTML
}

// ===== Retry =====
function initRetry() {
  getEl('retry-btn').addEventListener('click', () => {
    state = { selectedLLM: null, chosenIndex: null, shuffledLLMs: [] }
    document.querySelectorAll('.llm-card').forEach(c => c.classList.remove('selected'))
    showScreen('screen-select')
  })
}

// ===== Init =====
function init() {
  initSelectScreen()
  initRetry()
}

document.addEventListener('DOMContentLoaded', init)
