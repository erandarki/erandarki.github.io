/* ---------- Sidebar state (lg and up): pinned expanded / collapsed, saved across visits ---------- */
const SIDEBAR_KEY = 'sidebar'
const COLLAPSED_CLASS = 'is-sidebar-collapsed'

try {
  document.documentElement.classList.toggle(COLLAPSED_CLASS, localStorage.getItem(SIDEBAR_KEY) === 'collapsed')
} catch { /* storage unavailable: stay expanded */ }

/* ---------- Data: edit this to change the table ---------- */
const apps = [
  ['Facebook', 'facebook', 'info'],
  ['ChatGPT', 'openai', 'warning'],
  ['GitHub', 'github', 'accent'],
  ['Linkedin', 'linkedin', 'primary'],
  ['Pinterest', 'pinterest', 'danger'],
  ['WhatsApp', 'whatsapp', 'success'],
  ['Discord', 'discord', 'info'],
  ['Dropbox', 'dropbox', 'primary'],
  ['Sourceforge', 'sourceforge', 'danger'],
  ['Claude', 'claude', 'warning'],
  ['Stripe', 'stripe', 'accent'],
  ['Spotify', 'spotify', 'success'],
  ['Steam', 'steam', 'info'],
  ['Gitlab', 'gitlab', 'warning'],
  ['Twitch', 'twitch', 'accent'],
  ['Trello', 'trello', 'primary'],
  ['Dribbble', 'dribbble', 'danger'],
  ['Nvidia', 'nvidia', 'success'],
  ['Opencollective', 'opencollective', 'info'],
  ['TypeScript', 'typescript', 'primary'],
  ['Quora', 'quora', 'danger'],
  ['JavaScript', 'javascript', 'warning'],
  ['Microsoft Teams', 'microsoft-teams', 'accent'],
  ['Line', 'line', 'success']
].map(([name, icon, theme], i) => ({
  name,                 // app name
  icon,                 // any Bootstrap Icons name
  theme,                // any Bootstrap theme: primary, accent, success, danger, warning, info, inverse, secondary
  type: 'Web Application / HTTPS',
  identities: '67 Users, 13 Groups',
  site: 'Multiple locations',
  ip: '172.31.42.254/32',
  visible: i < 12
}))

document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('appRows')
  const template = document.getElementById('appRowTemplate')
  const search = document.getElementById('appSearch')
  const scroller = document.getElementById('tableScroller')
  const hint = document.getElementById('scrollHint')
  const dialog = document.getElementById('createDialog')
  const form = document.getElementById('createForm')

  /* ---------- Scroll hint: visible whenever the table overflows horizontally ---------- */
  const updateHint = () => {
    const overflowing = scroller.scrollWidth > scroller.clientWidth + 1
    hint.classList.toggle('d-none', !overflowing)
    hint.classList.toggle('d-flex', overflowing)
  }
  const observer = new ResizeObserver(updateHint)
  observer.observe(scroller)
  observer.observe(scroller.querySelector('table'))

  /* ---------- Rows ---------- */
  const render = () => {
    const query = search.value.trim().toLowerCase()
    const rows = apps
      .filter(app => !query || [app.name, app.type, app.site, app.ip].join(' ').toLowerCase().includes(query))
      .map(app => {
        const row = template.content.cloneNode(true)
        const field = name => row.querySelector(`[data-field="${name}"]`)

        field('name').textContent = app.name
        field('type').textContent = app.type
        field('identities').textContent = app.identities
        field('site').textContent = app.site
        field('ip').textContent = app.ip
        field('avatar').classList.add(`theme-${app.theme}`, `border-${app.theme}`)
        field('icon').classList.add(`bi-${app.icon}`)

        const toggle = field('visible')
        toggle.checked = app.visible
        toggle.addEventListener('change', () => { app.visible = toggle.checked })

        return row
      })

    tbody.replaceChildren(...rows)
    updateHint()
  }

  search.addEventListener('input', render)

  /* ---------- Sidebar toggle (hover-expand is CSS only) ---------- */
  const sidebarToggle = document.getElementById('sidebarToggle')
  const updateSidebarToggle = () => {
    const expanded = !document.documentElement.classList.contains(COLLAPSED_CLASS)
    sidebarToggle.setAttribute('aria-expanded', String(expanded))
    sidebarToggle.setAttribute('aria-label', expanded ? 'Collapse sidebar' : 'Expand sidebar')
  }
  updateSidebarToggle()

  sidebarToggle.addEventListener('click', () => {
    const collapsed = document.documentElement.classList.toggle(COLLAPSED_CLASS)
    try { localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded') } catch { /* storage unavailable */ }
    updateSidebarToggle()
  })

  /* ---------- Create dialog: close it, add the new row (animated), show the toast ---------- */
  const toastEl = document.getElementById('createdToast')
  const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  // Grows a freshly inserted row from 0 to its full height while fading it in (300ms, ease-out).
  // A table row can't be squeezed below its content, so each cell's content is wrapped in a clipping
  // <div> while the animation runs (this also stops the text from being squished), then unwrapped.
  const animateRowIn = row => {
    if (prefersReducedMotion()) return
    const timing = { duration: 300, easing: 'ease-out' }
    const unwrap = []

    for (const cell of row.cells) {
      const { paddingTop, paddingBottom } = getComputedStyle(cell)
      const inner = document.createElement('div')
      inner.style.overflow = 'hidden'
      inner.append(...cell.childNodes)
      cell.append(inner)

      inner.animate({ height: ['0px', `${inner.offsetHeight}px`] }, timing)
      cell.animate({ paddingTop: ['0px', paddingTop], paddingBottom: ['0px', paddingBottom] }, timing)
      unwrap.push(() => cell.replaceChildren(...inner.childNodes))
    }

    row.animate({ opacity: [0, 1] }, timing).finished
      .catch(() => {})
      .then(() => unwrap.forEach(fn => fn()))
  }

  const addApplication = () => {
    // Demo flow: the values typed in the form are not used, the new item is always this one
    const app = {
      name: 'Slack',
      icon: 'slack',
      theme: 'primary',
      type: 'Web Application / HTTPS',
      identities: '67 Users, 13 Groups',
      site: 'Multiple locations',
      ip: '172.31.42.254/32',
      visible: true
    }

    apps.unshift(app)          // newest first
    search.value = ''          // make sure an active search can't hide the new row
    render()
    scroller.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    animateRowIn(tbody.firstElementChild)

    toastEl.querySelector('[data-toast-app-name]').textContent = app.name
    if (window.bootstrap?.Toast) window.bootstrap.Toast.getOrCreateInstance(toastEl).show()
    else toastEl.classList.add('show')

    form.reset()
  }

  form.addEventListener('submit', event => {
    event.preventDefault()

    if (window.bootstrap?.Dialog) {
      // 1. close the dialog (with its own animation), then 2. add the row and 3. show the toast
      dialog.addEventListener('hidden.bs.dialog', addApplication, { once: true })
      window.bootstrap.Dialog.getOrCreateInstance(dialog).hide()
    } else {
      dialog.close()
      addApplication()
    }
  })

  /* ---------- Advanced mode: swap the table view for the full "create application" form ---------- */
  const defaultView = document.getElementById('defaultView')
  const advancedView = document.getElementById('advancedView')
  const advancedForm = document.getElementById('advancedForm')
  const crumbApplications = document.getElementById('crumbApplications')
  const crumbApplicationsLink = crumbApplications.querySelector('span')

  // The header (and its breadcrumb) stays; only the content below it is swapped
  const showView = advanced => {
    const show = (el, visible) => {
      el.classList.toggle('d-none', !visible)
      el.classList.toggle('d-flex', visible)
    }
    show(defaultView, !advanced)
    show(advancedView, advanced)

    // Breadcrumb: Assets > Applications  becomes  Assets > Applications > New
    document.querySelectorAll('[data-advanced-only]').forEach(el => el.classList.toggle('d-none', !advanced))
    crumbApplications.classList.toggle('active', !advanced)
    crumbApplicationsLink.classList.toggle('active', !advanced)
    crumbApplicationsLink.classList.toggle('fw-medium', !advanced)
    if (advanced) crumbApplications.removeAttribute('aria-current')
    else crumbApplications.setAttribute('aria-current', 'page')

    const entering = advanced ? advancedView : defaultView
    if (!prefersReducedMotion()) entering.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' })
  }

  // "Switch to advanced mode" (in the Create dialog): close the dialog, then swap the content
  document.getElementById('advancedModeLink').addEventListener('click', event => {
    event.preventDefault()

    const swap = () => {
      form.reset()
      document.getElementById('advancedScroller').scrollTop = 0
      showView(true)
      document.getElementById('advancedViewTitle').focus({ preventScroll: true })
    }

    if (window.bootstrap?.Dialog) {
      dialog.addEventListener('hidden.bs.dialog', swap, { once: true })
      window.bootstrap.Dialog.getOrCreateInstance(dialog).hide()
    } else {
      dialog.close()
      swap()
    }
  })

  // Cancel: discard the advanced form and go back to the default content
  // document.getElementById('advancedCancel').addEventListener('click', () => {
  //   advancedForm.reset()
  //   document.querySelectorAll('[data-segmented]').forEach(group => group.querySelector('.nav-link').click())
  //   showView(false)
  //   document.querySelector('[data-bs-target="#createDialog"]').focus({ preventScroll: true })
  // })

  document.querySelectorAll('.advanced-cancel').forEach(btn => {
  btn.addEventListener('click', () => {
    if (crumbApplications.contains(btn) && advancedView.classList.contains('d-none')) return;

    advancedForm.reset();
    document.querySelectorAll('[data-segmented]').forEach(group => group.querySelector('.nav-link').click());
    showView(false);
    document.querySelector('[data-bs-target="#createDialog"]').focus({ preventScroll: true });
  });
});



  // Create is not wired yet (UX flow only)
  advancedForm.addEventListener('submit', event => event.preventDefault())

  // Segmented controls (.nav-pills): one active option per group
  document.querySelectorAll('[data-segmented]').forEach(group => {
    group.addEventListener('click', event => {
      const option = event.target.closest('.nav-link')
      if (!option) return
      group.querySelectorAll('.nav-link').forEach(item => {
        item.classList.toggle('active', item === option)
        item.setAttribute('aria-pressed', String(item === option))
      })
    })
  })

  render()
})