const slides = document.querySelectorAll('.slide');
const slidesContainer = document.querySelector('.slides');
const prev = document.querySelector('.prev');
const next = document.querySelector('.next');
const dotsContainer = document.getElementById('dots');

const slidesPerPage = 4;
let currentPage = 0;

function getSlideWidth() {
  return slides[0].offsetWidth + 20; // รวม margin 10px ซ้าย/ขวา
}

function getTotalPages() {
  return Math.ceil(slides.length / slidesPerPage);
}

function createDots() {
  dotsContainer.innerHTML = '';
  for (let i = 0; i < getTotalPages(); i++) {
    const dot = document.createElement('span');
    dot.classList.add('dot');
    if (i === currentPage) dot.classList.add('active');
    dot.addEventListener('click', () => {
      currentPage = i;
      updateSlider();
    });
    dotsContainer.appendChild(dot);
  }
}

function updateSlider() {
  const offset = getSlideWidth() * slidesPerPage * currentPage;
  slidesContainer.style.transform = `translateX(-${offset}px)`;
  document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === currentPage);
  });
}

prev?.addEventListener('click', () => {
  currentPage = (currentPage - 1 + getTotalPages()) % getTotalPages();
  updateSlider();
});

next?.addEventListener('click', () => {
  currentPage = (currentPage + 1) % getTotalPages();
  updateSlider();
});

window.addEventListener('resize', updateSlider);

createDots();
updateSlider();
