const ROUTES = {
  '/': {
    title: 'Valley Wide Junk Removal | Fast, Affordable Junk Hauling Phoenix AZ',
    description: "Phoenix's top-rated junk removal. Same-day pickup, upfront pricing. Furniture, appliances, yard waste, construction debris. Licensed & insured. Call (602) 724-5865.",
    page: 'home'
  },
  '/services': {
    title: 'Our Services | Valley Wide Junk Removal Phoenix AZ',
    description: 'Full list of junk removal services in Phoenix AZ — furniture, appliances, yard waste, construction debris, estate cleanouts, hot tub removal.',
    page: 'services'
  },
  '/furniture-removal': {
    title: 'Furniture Removal Phoenix AZ | Same-Day Pickup | Valley Wide Junk Removal',
    description: 'Professional furniture removal in Phoenix AZ. Sofas, beds, dressers — we remove it all. Same-day pickup available. Call (602) 724-5865.',
    canonical: 'https://phxjunk.org/furniture-removal',
    page: 'furniture-removal'
  },
  '/appliance-removal': {
    title: 'Appliance Removal Phoenix AZ | Same-Day Haul-Away | Valley Wide Junk Removal',
    description: 'Appliance removal and haul-away in Phoenix AZ. Refrigerators, washers, dryers, dishwashers. Same-day pickup available. Call (602) 724-5865.',
    canonical: 'https://phxjunk.org/appliance-removal',
    page: 'appliance-removal'
  },
  '/construction-debris-removal': {
    title: 'Construction Debris Removal Phoenix AZ | Valley Wide Junk Removal',
    description: 'Construction debris removal in Phoenix AZ. Drywall, lumber, tile, concrete, roofing waste. Same-day pickup for contractors. Call (602) 724-5865.',
    canonical: 'https://phxjunk.org/construction-debris-removal',
    page: 'construction-debris-removal'
  },
  '/garage-estate-cleanouts': {
    title: 'Garage & Estate Cleanouts Phoenix AZ | Valley Wide Junk Removal',
    description: 'Full garage and estate cleanouts in Phoenix AZ. We sort, haul, and dispose — handling everything with efficiency and care. Call (602) 724-5865.',
    canonical: 'https://phxjunk.org/garage-estate-cleanouts',
    page: 'garage-estate-cleanouts'
  },
  '/hot-tub-shed-removal': {
    title: 'Hot Tub & Shed Removal Phoenix AZ | Valley Wide Junk Removal',
    description: 'Hot tub and shed removal in Phoenix AZ. We dismantle, haul, and dispose — no job too big. Same-day available. Call (602) 724-5865.',
    canonical: 'https://phxjunk.org/hot-tub-shed-removal',
    page: 'hot-tub-shed-removal'
  },
  '/yard-waste-removal': {
    title: 'Yard Waste Removal Phoenix AZ | Valley Wide Junk Removal',
    description: 'Yard waste removal in Phoenix AZ. Palm fronds, branches, dirt, rocks, green waste. Same-day pickup available. Call (602) 724-5865.',
    canonical: 'https://phxjunk.org/yard-waste-removal',
    page: 'yard-waste-removal'
  }
};

const pageEl  = document.getElementById('page-content');
const descEl  = document.querySelector('meta[name="description"]');
const canonEl = document.getElementById('canonical-link');

let currentPage = null;

async function navigate(rawPath, pushState) {
  // Strip trailing slash (except root)
  const path = rawPath === '/' ? '/' : rawPath.replace(/\/$/, '').split('?')[0];
  const route = ROUTES[path] || ROUTES['/'];

  // Avoid reloading same page (unless forced)
  if (route.page === currentPage && !location.hash) return;

  try {
    const res = await fetch('/pages/' + route.page + '.html');
    if (!res.ok) throw new Error(res.status);
    const html = await res.text();

    pageEl.innerHTML = html;
    currentPage = route.page;

    // Update meta
    document.title = route.title;
    if (descEl) descEl.setAttribute('content', route.description || '');
    if (canonEl) {
      if (route.canonical) {
        canonEl.setAttribute('href', route.canonical);
      } else {
        canonEl.setAttribute('href', 'https://phxjunk.org' + path);
      }
    }

    // Update active nav link
    document.querySelectorAll('.nav a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === path || (path === '/' && a.getAttribute('href') === '/'));
    });

    if (pushState) history.pushState({ page: route.page }, route.title, path);

    // Scroll
    window.scrollTo(0, 0);

    // Fire gtag pageview
    if (typeof gtag !== 'undefined') {
      gtag('event', 'page_view', { page_location: location.href, page_title: route.title });
    }
  } catch (e) {
    console.error('Router error:', e);
  }
}

// Intercept clicks
document.addEventListener('click', function(e) {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href) return;

  // Let external links, tel:, mailto:, _blank through
  if (href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:') || a.target === '_blank') return;

  // Hash-only links: just scroll
  if (href.startsWith('#')) {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  // Internal navigation
  e.preventDefault();
  navigate(href, true);
});

// Back/forward
window.addEventListener('popstate', function() {
  navigate(location.pathname, false);
});

// Initial load
navigate(location.pathname, false);
