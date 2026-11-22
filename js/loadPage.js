let snippetLenis = null;
let snippetRafId = null;

function startSnippetLenis() {
  const snippetEl = document.querySelector('.html-snippet');
  const contentEl = snippetEl.querySelector('.container.target') || snippetEl;

  if (snippetRafId) {
    cancelAnimationFrame(snippetRafId);
    snippetRafId = null;
  }

  if (snippetLenis) {
    snippetLenis.destroy();
    snippetLenis = null;
  }

  snippetLenis = new Lenis({
    wrapper: snippetEl,
    content: contentEl,
    duration: 1.6,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: true
  });

  snippetLenis.scrollTo(0, { immediate: true });

  function snippetRaf(time) {
    if (!snippetLenis) return;
    snippetLenis.raf(time);
    snippetRafId = requestAnimationFrame(snippetRaf);
  }

  snippetRafId = requestAnimationFrame(snippetRaf);
}

// Show html snippet section
function showSnippetSection(name) {
  mainLenis.stop(); // Stop main page scroll

  if (name === 'cv') {
    $('.projects-nav').addClass('d-none');
  } else {
    $('.projects-nav').removeClass('d-none');
  }

  const $snippet = $('.html-snippet');
  $snippet.off('animationend webkitAnimationEnd oAnimationEnd');
  $snippet.removeClass('fadeOut d-none').addClass('fadeIn');
  $snippet.one('animationend webkitAnimationEnd oAnimationEnd', function () {
    $snippet.removeClass('d-none');
    snippetLenis?.resize();
  });

  $snippet.scrollTop(0);
  startSnippetLenis();
}

// Adjust padding on scroll
$('.html-snippet').on('scroll', function () {
  if ($('.html-snippet').scrollTop() > 0) {
    $('.nav-html-snippet').removeClass('py-5');
  } else {
    $('.nav-html-snippet').addClass('py-5');
  }
});

// Close html-snippet section
$('.close-html-snippet').on('click', function () {
  if (snippetRafId) {
    cancelAnimationFrame(snippetRafId);
    snippetRafId = null;
  }

  if (snippetLenis) {
    snippetLenis.destroy();
    snippetLenis = null;
  }

  const $snippet = $('.html-snippet');
  $snippet.off('animationend webkitAnimationEnd oAnimationEnd');
  $snippet.removeClass('fadeIn').addClass('fadeOut');
  $snippet.one('animationend webkitAnimationEnd oAnimationEnd', function () {
    $snippet.addClass('d-none');
  });

  mainLenis.start(); // Restart main page scroll
});

// Esc key triggers a click event
$(document).on('keydown', function (event) {
  if (event.key === 'Escape' || event.keyCode === 27) {
    $('.close-html-snippet').trigger('click');
  }
});

// Load HTML Snippet
const targetEl = document.querySelector('.target');

function loadSnippet(name) {
  showSnippetSection(name);

  fetch(`html-snippets/${name}.html`)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load snippet: ${res.status}`);
      }
      return res.text();
    })
    .then((htmlSnippet) => {
      targetEl.innerHTML = htmlSnippet;
      $('.html-snippet').scrollTop(0);
      snippetLenis?.scrollTo(0, { immediate: true });
      snippetLenis?.resize();

      $('.carousel').carousel(); // Initialize Bootstrap carousel[cite: 11]
      animateCountUp(); // Trigger count up animation[cite: 11]

      if (name === 'design-system') {
        sliderImgCompare();
      }
    })
    .catch((err) => {
      console.error(err);
    });
}

// Carousel
const carousel = document.querySelector('.carousel');

const flkty = new Flickity(carousel, {
  imagesLoaded: true,
  wrapAround: true
});

flkty.on('staticClick', function (event, pointer, cellElement, cellIndex) {
  if (!cellElement || !cellElement.classList.contains('is-selected')) {
    return;
  }
  loadSnippet(cellElement.getAttribute('data-name'));
});

$('.previous-project').on('click', function () {
  flkty.previous();
  loadSnippet(flkty.selectedElement.getAttribute('data-name'));
});

$('.next-project').on('click', function () {
  flkty.next();
  loadSnippet(flkty.selectedElement.getAttribute('data-name'));
});