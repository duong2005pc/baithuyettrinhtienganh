const slides = [...document.querySelectorAll('.slide')];
let index = 0;
const progress = document.getElementById('progressBar');
const current = document.getElementById('current');
const total = document.getElementById('total');
const notesPanel = document.getElementById('notesPanel');
const notesText = document.getElementById('notesText');

total.textContent = String(slides.length).padStart(2, '0');

function showSlide(nextIndex) {
  index = Math.max(0, Math.min(slides.length - 1, nextIndex));
  slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
  current.textContent = String(index + 1).padStart(2, '0');
  progress.style.width = ((index + 1) / slides.length * 100) + '%';
  notesText.textContent = slides[index].dataset.notes || 'No speaker notes for this slide.';
  document.title = (slides[index].dataset.title || 'Slide') + ' — Understanding Bank Transactions';
  // Keep the slide position and speaker notes in sync for assistive technology.
  slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== index)));
}

function next() { showSlide(index + 1); }
function prev() { showSlide(index - 1); }

document.getElementById('nextBtn').addEventListener('click', next);
document.getElementById('prevBtn').addEventListener('click', prev);

function toggleNotes(force) {
  notesPanel.classList.toggle('open', force === undefined ? !notesPanel.classList.contains('open') : force);
}
document.getElementById('notesBtn').addEventListener('click', () => toggleNotes());
document.getElementById('closeNotes').addEventListener('click', () => toggleNotes(false));

function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}
document.getElementById('fullBtn').addEventListener('click', toggleFullscreen);

document.addEventListener('keydown', event => {
  const target = event.target;
  const interactive = target && (
    target.matches('button, input, textarea, select, a, [contenteditable="true"]') ||
    target.closest('.reveal-btn')
  );

  // Let quiz buttons receive Enter/Space without also advancing the presentation.
  if (interactive && [' ', 'Enter'].includes(event.key)) return;

  if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(event.key)) {
    event.preventDefault(); next();
  } else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(event.key)) {
    event.preventDefault(); prev();
  } else if (event.key === 'Home') {
    showSlide(0);
  } else if (event.key === 'End') {
    showSlide(slides.length - 1);
  } else if (event.key.toLowerCase() === 'n') {
    toggleNotes();
  } else if (event.key.toLowerCase() === 'f') {
    toggleFullscreen();
  }
});

let touchX = 0;
document.addEventListener('touchstart', event => {
  touchX = event.changedTouches[0].screenX;
}, { passive: true });
document.addEventListener('touchend', event => {
  const dx = event.changedTouches[0].screenX - touchX;
  if (Math.abs(dx) > 55) dx < 0 ? next() : prev();
}, { passive: true });

document.querySelectorAll('.reveal-btn').forEach(button => {
  button.addEventListener('click', () => {
    const panel = button.parentElement.querySelector('.answer-panel');
    const willShow = panel.hidden;
    panel.hidden = !willShow;
    button.setAttribute('aria-expanded', String(willShow));
    button.innerHTML = willShow ? 'HIDE ANSWER <span>−</span>' : 'SHOW ANSWER <span>＋</span>';
  });
});

showSlide(0);
