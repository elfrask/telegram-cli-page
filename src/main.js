/* ==========================================================================
   tgc — sitio oficial · JS compartido (sin dependencias)
   · header con sombra al hacer scroll
   · menú móvil accesible
   · botones «Copiar» con feedback
   · pestañas accesibles (roving tabindex)
   · resaltado de la sección activa en la documentación
   · terminal animada del hero (respeta prefers-reduced-motion)
   · aparición suave de encabezados de sección
   ========================================================================== */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

/* ---------- Header ------------------------------------------------------- */
const header = document.querySelector('.site-header')

if (header) {
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8)
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
}

/* ---------- Menú móvil --------------------------------------------------- */
const navToggle = document.querySelector('.nav-toggle')
const siteNav = document.querySelector('.site-nav')

if (navToggle && siteNav) {
  const setOpen = (open) => {
    siteNav.dataset.open = String(open)
    navToggle.setAttribute('aria-expanded', String(open))
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
  }

  navToggle.addEventListener('click', () => {
    setOpen(siteNav.dataset.open !== 'true')
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.dataset.open === 'true') {
      setOpen(false)
      navToggle.focus()
    }
  })

  document.addEventListener('click', (event) => {
    if (
      siteNav.dataset.open === 'true' &&
      !siteNav.contains(event.target) &&
      !navToggle.contains(event.target)
    ) {
      setOpen(false)
    }
  })

  const wide = window.matchMedia('(min-width: 881px)')
  wide.addEventListener('change', (event) => {
    if (event.matches) setOpen(false)
  })
}

/* ---------- Copiar al portapapeles -------------------------------------- */
const liveRegion = document.createElement('p')
liveRegion.className = 'sr-only'
liveRegion.setAttribute('aria-live', 'polite')
document.body.appendChild(liveRegion)

function fallbackCopy(text) {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.top = '-1000px'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  return ok
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      /* cae al método clásico */
    }
  }
  return fallbackCopy(text)
}

function bindCopyButton(button) {
  const container = button.closest('.code, .prompt')
  const source = container ? container.querySelector('pre') : null
  if (!source) return

  let timer = null
  const original = button.textContent.trim()

  button.addEventListener('click', async () => {
    const text = source.textContent.replace(/^\n+|\n+$/g, '')
    const ok = await copyText(text)

    window.clearTimeout(timer)
    button.textContent = ok ? 'Copiado' : 'Error'
    button.dataset.state = ok ? 'ok' : 'error'
    liveRegion.textContent = ok ? 'Copiado al portapapeles' : 'No se pudo copiar'

    timer = window.setTimeout(() => {
      button.textContent = original
      delete button.dataset.state
    }, 1800)
  })
}

document.querySelectorAll('[data-copy]').forEach(bindCopyButton)

/* ---------- Pestañas ----------------------------------------------------- */
document.querySelectorAll('[data-tabs]').forEach((root) => {
  const tabs = Array.from(root.querySelectorAll('[role="tab"]'))
  if (!tabs.length) return

  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')))

  const select = (index) => {
    tabs.forEach((tab, i) => {
      const active = i === index
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      const panel = panels[i]
      if (panel) panel.hidden = !active
    })
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index))
    tab.addEventListener('keydown', (event) => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
      if (!keys.includes(event.key)) return
      event.preventDefault()

      let next = index
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = tabs.length - 1

      select(next)
      tabs[next].focus()
    })
  })

  select(Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')))
})

/* ---------- Documentación: sección activa ------------------------------- */
const tocLinks = Array.from(document.querySelectorAll('.page-toc a[href^="#"]'))

if (tocLinks.length) {
  const entries = tocLinks
    .map((link) => {
      const target = document.getElementById(link.getAttribute('href').slice(1))
      return target ? { link, target } : null
    })
    .filter(Boolean)

  let frame = 0

  const updateActive = () => {
    frame = 0
    const marker = window.scrollY + 150
    let active = entries[0]

    for (const entry of entries) {
      if (entry.target.offsetTop <= marker) active = entry
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
    if (atBottom) active = entries[entries.length - 1]

    for (const entry of entries) {
      const isActive = entry === active
      entry.link.classList.toggle('is-active', isActive)
      if (isActive) entry.link.setAttribute('aria-current', 'location')
      else entry.link.removeAttribute('aria-current')
    }
  }

  const scheduleUpdate = () => {
    if (frame) return
    frame = window.requestAnimationFrame(updateActive)
  }

  updateActive()
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', scheduleUpdate)
}

/* ---------- Terminal del hero ------------------------------------------- */
const terminal = document.querySelector('[data-terminal]')

if (terminal) {
  const body = terminal.querySelector('[data-term-body]')
  const replay = terminal.querySelector('[data-term-replay]')

  const flow = [
    {
      cmd: 'tgc set token',
      outputs: [
        ['ok', '✓ Token guardado · bot @mi_bot'],
        ['dim', '  fingerprint sha256:8614… · key.token 0600'],
      ],
    },
    {
      cmd: 'tgc login',
      outputs: [
        ['dim', '  Código de vinculación: ABCD2345'],
        ['ok', '✓ Sesión iniciada · owner @tu_usuario'],
      ],
    },
    {
      cmd: 'tgc notify done "Migración completada" --details filas=1240',
      outputs: [['ok', '✓ {ok: true, kind: "done", message_ids: [42]}']],
    },
  ]

  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms))
  let runId = 0

  const makeLine = (className) => {
    const line = document.createElement('div')
    line.className = 't-line'
    if (className) line.classList.add(className)
    body.appendChild(line)
    return line
  }

  const paintStatic = () => {
    body.textContent = ''
    for (const step of flow) {
      const line = makeLine()
      const prompt = document.createElement('span')
      prompt.className = 't-prompt'
      prompt.textContent = '$'
      const cmd = document.createElement('span')
      cmd.className = 't-cmd'
      cmd.textContent = step.cmd
      line.append(prompt, cmd)

      for (const [kind, text] of step.outputs) {
        const outLine = makeLine()
        const out = document.createElement('span')
        out.className = kind === 'ok' ? 't-ok' : 't-out'
        out.textContent = text
        outLine.appendChild(out)
      }
    }
    const last = makeLine()
    const prompt = document.createElement('span')
    prompt.className = 't-prompt'
    prompt.textContent = '$'
    last.appendChild(prompt)
    const cursor = document.createElement('span')
    cursor.className = 't-cursor'
    cursor.setAttribute('aria-hidden', 'true')
    last.appendChild(cursor)
  }

  const typeFlow = async (id) => {
    body.textContent = ''
    const speed = 13

    for (const step of flow) {
      if (id !== runId) return

      const line = makeLine()
      const prompt = document.createElement('span')
      prompt.className = 't-prompt'
      prompt.textContent = '$'
      const cmd = document.createElement('span')
      cmd.className = 't-cmd'
      const cursor = document.createElement('span')
      cursor.className = 't-cursor'
      cursor.setAttribute('aria-hidden', 'true')
      line.append(prompt, cmd, cursor)

      for (const char of step.cmd) {
        if (id !== runId) return
        cmd.textContent += char
        await wait(speed + (Math.random() < 0.12 ? 22 : 0))
      }

      cursor.remove()
      await wait(190)

      for (const [kind, text] of step.outputs) {
        if (id !== runId) return
        const outLine = makeLine()
        const out = document.createElement('span')
        out.className = kind === 'ok' ? 't-ok' : 't-out'
        out.textContent = text
        outLine.appendChild(out)
        await wait(120)
      }

      await wait(260)
    }

    if (id !== runId) return
    const last = makeLine()
    const prompt = document.createElement('span')
    prompt.className = 't-prompt'
    prompt.textContent = '$'
    last.appendChild(prompt)
    const cursor = document.createElement('span')
    cursor.className = 't-cursor'
    cursor.setAttribute('aria-hidden', 'true')
    last.appendChild(cursor)
  }

  const start = () => {
    runId += 1
    const id = runId
    if (prefersReducedMotion.matches) {
      paintStatic()
      return
    }
    typeFlow(id)
  }

  if (replay) replay.addEventListener('click', start)

  if (prefersReducedMotion.matches) {
    paintStatic()
  } else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          start()
        }
      },
      { threshold: 0.2 }
    )
    observer.observe(terminal)
    body.textContent = ''
  } else {
    start()
  }
}

/* ---------- Aparición suave --------------------------------------------- */
// Sin animaciones de entrada por defecto: el contenido debe ser visible aunque
// JavaScript falle. El único movimiento está en la terminal y en los hovers.
