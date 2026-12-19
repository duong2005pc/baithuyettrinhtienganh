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
  document.title = (slides[index].dataset.title || 'Slide') + ' — Banking Products and Services';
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

// Multiple-choice quiz: select one option, submit, then show immediate feedback.
// No timer and no score are recorded.
document.querySelectorAll('.single-quiz-card').forEach(card => {
  const options = [...card.querySelectorAll('.mcq-option')];
  const submit = card.querySelector('.submit-answer');
  const feedback = card.querySelector('.quiz-feedback');
  const correctAnswer = card.dataset.answer;
  let selected = null;
  let submitted = false;

  options.forEach(option => {
    option.addEventListener('click', () => {
      if (submitted) return;
      selected = option.dataset.choice;
      options.forEach(item => item.classList.toggle('selected', item === option));
      submit.disabled = false;
      feedback.textContent = '';
      feedback.className = 'quiz-feedback';
    });
  });

  submit.addEventListener('click', () => {
    if (!selected || submitted) return;
    submitted = true;
    options.forEach(option => {
      option.disabled = true;
      if (option.dataset.choice === correctAnswer) option.classList.add('correct');
      if (option.dataset.choice === selected && selected !== correctAnswer) option.classList.add('wrong');
      option.classList.remove('selected');
    });
    submit.disabled = true;
    if (selected === correctAnswer) {
      feedback.textContent = '✓ CORRECT! Great job! 🎉';
      feedback.classList.add('is-correct');
    } else {
      feedback.textContent = 'Not quite! The correct answer is ' + correctAnswer + '. Keep going! 💙';
      feedback.classList.add('is-wrong');
    }
    submit.textContent = 'ANSWER SUBMITTED ✓';
  });
});

document.addEventListener('keydown', event => {
  const target = event.target;
  const interactive = target && (
    target.matches('button, input, textarea, select, a, [contenteditable="true"]') ||
    target.closest('.mcq-option, .submit-answer, .reveal-btn')
  );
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

showSlide(0);
