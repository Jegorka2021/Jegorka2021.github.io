// Czech it out — shared behaviour for every page.

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Current year in the footer.
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Fade elements in as they scroll into view.
const revealItems = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add('is-visible'));
}

// Hero video speed.
document.querySelectorAll('video[data-playback-rate]').forEach((video) => {
  video.playbackRate = Number(video.dataset.playbackRate);
});

// Cross-fading image galleries on the tour cards.
if (!reducedMotion) {
  document.querySelectorAll('.fade-gallery').forEach((gallery) => {
    const images = gallery.querySelectorAll('img');
    if (images.length < 2) return;
    let current = 0;
    setInterval(() => {
      images[current].classList.remove('is-active');
      current = (current + 1) % images.length;
      images[current].classList.add('is-active');
    }, 2500);
  });
}

// "Where would you like to go?" picker on the home page.
const tripForm = document.getElementById('tripForm');
tripForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const url = tripForm.elements.trip.value;
  if (url) window.location.href = url;
});

// Booking forms on the tour pages.
//
// Prices live in data attributes on the <form>:
//   data-prices="a,b,…"          price per person for 1, 2, … guests
//   data-prices-lunch="a,b,…"    same, when the "With Lunch" option is chosen
//   data-senior-discount="n"     € off per guest aged 65+ (needs a #seniors select)
const parsePrices = (value) => (value ? value.split(',').map(Number) : null);

document.querySelectorAll('form.booking-form').forEach((form) => {
  const prices = parsePrices(form.dataset.prices);
  const lunchPrices = parsePrices(form.dataset.pricesLunch);
  const seniorDiscount = Number(form.dataset.seniorDiscount) || 0;

  const { guests, seniors, date, total_price: totalField } = form.elements;
  const summary = form.querySelector('.price-summary');
  const perPersonOut = form.querySelector('[data-price-per-person]');
  const totalOut = form.querySelector('[data-price-total]');
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('[type="submit"]');

  // No bookings in the past.
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  date.min = today.toISOString().slice(0, 10);

  function fillSeniorOptions() {
    const max = Number(guests.value) || 0;
    const previous = seniors.value;
    seniors.replaceChildren(new Option('Select number of seniors', ''));
    for (let i = 0; i <= max; i++) seniors.add(new Option(String(i), String(i)));
    if (previous !== '' && Number(previous) <= max) seniors.value = previous;
  }

  function quote() {
    const count = Number(guests.value);
    if (!count) return null;

    let table = prices;
    if (lunchPrices) {
      const lunch = form.elements.lunch.value;
      if (!lunch) return null;
      if (lunch === 'With Lunch') table = lunchPrices;
    }
    const adultPrice = table[count - 1];

    if (!seniors) {
      return { label: `${adultPrice} €`, total: adultPrice * count };
    }
    if (seniors.value === '') return null;
    const seniorCount = Number(seniors.value);
    const adultCount = count - seniorCount;
    const seniorPrice = adultPrice - seniorDiscount;
    const parts = [];
    if (adultCount) parts.push(`${adultPrice} €`);
    if (seniorCount) parts.push(`${seniorPrice} € (65+)`);
    return {
      label: parts.join(' / '),
      total: adultCount * adultPrice + seniorCount * seniorPrice,
    };
  }

  function updatePrice() {
    const result = quote();
    perPersonOut.textContent = result ? result.label : '—';
    totalOut.textContent = result ? `${result.total} €` : '—';
    totalField.value = result ? result.total : '';
    if (result && !reducedMotion) {
      summary.classList.remove('is-updated');
      void summary.offsetWidth; // restart the animation
      summary.classList.add('is-updated');
    }
  }

  form.addEventListener('change', (event) => {
    if (seniors && event.target === guests) fillSeniorOptions();
    updatePrice();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.hidden = true;
    submit.disabled = true;
    const label = submit.textContent;
    submit.textContent = 'Sending…';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      window.location.href = 'thank-you.html';
    } catch {
      status.hidden = false;
      submit.disabled = false;
      submit.textContent = label;
    }
  });

  updatePrice();
});
