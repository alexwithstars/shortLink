import {
  getLinks,
  checkToken,
  createLink,
  updateLink,
  deleteLink
} from './apis/links.js'

const STORAGE_KEY = 'shorty_admin_token'

// Estado de la aplicación
const state = {
  links: [],
  token: window.localStorage.getItem(STORAGE_KEY) || '',
  editingId: null
}

// Referencias DOM
const dom = {
  tokenTrigger: document.getElementById('token-trigger'),
  tokenIndicator: document.getElementById('token-indicator'),
  authHint: document.getElementById('auth-hint'),
  hintOpenToken: document.getElementById('hint-open-token'),
  editorSection: document.getElementById('editor-section'),
  linkForm: document.getElementById('link-form'),
  aliasInput: document.getElementById('alias-input'),
  urlInput: document.getElementById('url-input'),
  submitBtn: document.getElementById('submit-btn'),
  cancelEditBtn: document.getElementById('cancel-edit-btn'),
  formErrors: document.getElementById('form-errors'),
  linksList: document.getElementById('links-list'),
  linksCount: document.getElementById('links-count'),
  tokenModal: document.getElementById('token-modal'),
  tokenForm: document.getElementById('token-form'),
  tokenInput: document.getElementById('token-input'),
  tokenFeedback: document.getElementById('token-feedback'),
  clearTokenBtn: document.getElementById('clear-token-btn'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  cancelTokenBtn: document.getElementById('cancel-token-btn'),
  saveTokenBtn: document.getElementById('save-token-btn'),
  toast: document.getElementById('toast')
}

// --- Utilidades UI ---

let toastTimer
function showToast (message) {
  dom.toast.textContent = message
  dom.toast.classList.remove('hidden')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => dom.toast.classList.add('hidden'), 2600)
}

function updateAuthUI () {
  const hasToken = Boolean(state.token)
  dom.tokenIndicator.classList.toggle('active', hasToken)
  dom.authHint.classList.toggle('hidden', hasToken)
  dom.editorSection.classList.toggle('readonly-mode', !hasToken)
  dom.clearTokenBtn.classList.toggle('hidden', !hasToken)
  renderLinks()
}

function clearFormErrors () {
  dom.formErrors.innerHTML = ''
  dom.formErrors.classList.add('hidden')
}

function showApiError (error) {
  dom.formErrors.classList.remove('hidden')

  if (error?.type === 'validation' && Array.isArray(error.errors)) {
    const items = error.errors
      .map((e) => `<li><strong>${escapeHtml(e.path)}:</strong> ${escapeHtml(e.message)}</li>`)
      .join('')
    dom.formErrors.innerHTML = `<ul>${items}</ul>`
    return
  }

  const msg = error?.message || 'Ocurrió un error al procesar la solicitud.'
  dom.formErrors.textContent = msg
}

function escapeHtml (str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

// --- Gestión de Token ---

function openTokenModal (feedbackMsg = '', isError = false) {
  dom.tokenInput.value = state.token
  dom.tokenFeedback.classList.add('hidden')
  if (feedbackMsg) {
    dom.tokenFeedback.textContent = feedbackMsg
    dom.tokenFeedback.className = `feedback-text ${isError ? 'error' : 'success'}`
  }
  dom.tokenModal.showModal()
  dom.tokenInput.focus()
}

function closeTokenModal () {
  dom.tokenModal.close()
}

dom.tokenTrigger.addEventListener('click', () => openTokenModal())
dom.hintOpenToken.addEventListener('click', () => openTokenModal())
dom.closeModalBtn.addEventListener('click', closeTokenModal)
dom.cancelTokenBtn.addEventListener('click', closeTokenModal)

dom.tokenForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const candidate = dom.tokenInput.value.trim()

  if (!candidate) {
    dom.tokenFeedback.textContent = 'Escribe un token o usa "Eliminar token".'
    dom.tokenFeedback.className = 'feedback-text error'
    return
  }

  dom.saveTokenBtn.disabled = true
  dom.saveTokenBtn.textContent = 'Verificando...'

  try {
    const isValid = await checkToken(candidate)
    if (!isValid) {
      dom.tokenFeedback.textContent = 'Token inválido. Inténtalo de nuevo.'
      dom.tokenFeedback.className = 'feedback-text error'
      return
    }

    state.token = candidate
    window.localStorage.setItem(STORAGE_KEY, candidate)
    updateAuthUI()
    closeTokenModal()
    showToast('Token guardado correctamente')
  } catch {
    dom.tokenFeedback.textContent = 'Error de red al verificar el token.'
    dom.tokenFeedback.className = 'feedback-text error'
  } finally {
    dom.saveTokenBtn.disabled = false
    dom.saveTokenBtn.textContent = 'Verificar y guardar'
  }
})

dom.clearTokenBtn.addEventListener('click', () => {
  state.token = ''
  window.localStorage.removeItem(STORAGE_KEY)
  resetEditor()
  updateAuthUI()
  closeTokenModal()
  showToast('Token eliminado')
})

// --- CRUD de Enlaces ---

async function loadLinks () {
  try {
    const links = await getLinks()
    state.links = Array.isArray(links) ? links : []
    renderLinks()
  } catch {
    dom.linksList.innerHTML = '<p class="empty-state">No se pudieron cargar los enlaces.</p>'
  }
}

function renderLinks () {
  dom.linksCount.textContent = state.links.length

  if (state.links.length === 0) {
    dom.linksList.innerHTML = '<p class="empty-state">Aún no hay enlaces acortados.</p>'
    return
  }

  const origin = window.location.origin
  const canEdit = Boolean(state.token)

  dom.linksList.innerHTML = state.links
    .map((link) => {
      const shortHref = `/${encodeURIComponent(link.alias)}`
      const fullShortUrl = `${origin}/${link.alias}`
      const clicksLabel = `${link.clicks ?? 0} ${link.clicks === 1 ? 'clic' : 'clics'}`

      return `
        <article class="link-item" data-id="${escapeHtml(link.id)}">
          <div class="link-info">
            <div class="link-top">
              <a href="${shortHref}" target="_blank" rel="noopener noreferrer" class="short-url">/${escapeHtml(link.alias)}</a>
              <span class="clicks-pill">${clicksLabel}</span>
            </div>
            <span class="target-url" title="${escapeHtml(link.url)}">${escapeHtml(link.url)}</span>
          </div>

          <div class="item-actions">
            <button type="button" class="icon-btn" data-action="copy" data-url="${escapeHtml(fullShortUrl)}" title="Copiar enlace">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
            ${
              canEdit
                ? `
              <button type="button" class="icon-btn" data-action="edit" title="Editar">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button type="button" class="icon-btn delete" data-action="delete" title="Eliminar">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            `
                : ''
            }
          </div>
        </article>
      `
    })
    .join('')
}

function startEditing (link) {
  state.editingId = link.id
  dom.aliasInput.value = link.alias
  dom.urlInput.value = link.url
  dom.submitBtn.textContent = 'Guardar cambios'
  dom.cancelEditBtn.classList.remove('hidden')
  clearFormErrors()
  dom.aliasInput.focus()
}

function resetEditor () {
  state.editingId = null
  dom.linkForm.reset()
  dom.submitBtn.textContent = 'Acortar'
  dom.cancelEditBtn.classList.add('hidden')
  clearFormErrors()
}

dom.cancelEditBtn.addEventListener('click', resetEditor)

dom.linkForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  clearFormErrors()

  if (!state.token) {
    openTokenModal('Necesitas configurar un token para realizar esta acción.', true)
    return
  }

  const payload = {
    alias: dom.aliasInput.value.trim(),
    url: dom.urlInput.value.trim()
  }

  dom.submitBtn.disabled = true

  try {
    const result = state.editingId
      ? await updateLink(state.editingId, payload, state.token)
      : await createLink(payload, state.token)

    if (!result.ok) {
      showApiError(result.error)
      return
    }

    if (state.editingId) {
      state.links = state.links.map((item) =>
        item.id === state.editingId ? result.data : item
      )
      showToast('Enlace actualizado')
    } else {
      state.links.unshift(result.data)
      showToast('Enlace creado')
    }

    resetEditor()
    renderLinks()
  } catch {
    showApiError({ message: 'Error de conexión con el servidor.' })
  } finally {
    dom.submitBtn.disabled = false
  }
})

// Delegación de eventos en la lista
dom.linksList.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]')
  if (!btn) return

  const action = btn.dataset.action
  const itemEl = btn.closest('.link-item')
  const id = itemEl?.dataset.id

  if (action === 'copy') {
    await navigator.clipboard.writeText(btn.dataset.url)
    showToast('Enlace copiado al portapapeles')
    return
  }

  const link = state.links.find((l) => l.id === id)
  if (!link) return

  if (action === 'edit') {
    startEditing(link)
    return
  }

  if (action === 'delete') {
    if (!state.token) {
      openTokenModal('Configura tu token para poder eliminar.', true)
      return
    }

    btn.disabled = true
    try {
      const result = await deleteLink(id, state.token)
      if (!result.ok) {
        showToast(result.error?.message || 'No se pudo eliminar el enlace')
        btn.disabled = false
        return
      }

      if (state.editingId === id) resetEditor()
      state.links = state.links.filter((l) => l.id !== id)
      renderLinks()
      showToast('Enlace eliminado')
    } catch {
      showToast('Error de red al eliminar')
      btn.disabled = false
    }
  }
})

// --- Inicialización ---
updateAuthUI()
loadLinks()
