document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-lottie-src]').forEach(el => {
    const host = el.closest('[data-lottie-trigger]') || el
    const mode = host.dataset.lottieTrigger || 'hover'

    const anim = lottie.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      path: el.dataset.lottieSrc
    })

    // Keep resting frame visible
    anim.addEventListener('DOMLoaded', () => anim.goToAndStop(0, true))

    const replay = () => {
      anim.stop()
      anim.play()
    }

    if (mode === 'hover') {
      host.addEventListener('pointerenter', replay)
    } else if (mode === 'click') {
      host.addEventListener('click', replay)
    } else if (mode === 'both') {
      host.addEventListener('pointerenter', replay)
      host.addEventListener('click', replay)
    }
  })
})