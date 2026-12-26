function sliderImgCompare() {
  const container = document.querySelector(".image-comparison");
  const slider = container?.querySelector(".slider");
  const beforeImage = container?.querySelector(".before-image");
  const sliderLine = container?.querySelector(".slider-line");
  const sliderIcon = container?.querySelector(".slider-icon");

  if (!container || !slider || !beforeImage || !sliderLine || !sliderIcon) return;

  const update = (rawValue) => {
    const val = Math.max(0, Math.min(100, Number(rawValue)));
    const pct = `${val}%`;

    beforeImage.style.width = pct;
    sliderLine.style.left = pct;
    sliderIcon.style.left = pct;

    // Expose live position to SCSS for edge-aware pill clipping
    container.style.setProperty("--pos", val);
  };

  slider.addEventListener("input", (e) => update(e.target.value));
  update(slider.value || 50);
}