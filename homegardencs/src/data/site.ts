// Central content/data for the site — update services, hours, address
// and images HERE, in one place. Facts verified from homegardencs.com
// on 2026-12-26; do not invent contact data (no phone/email published
// on the current site) or testimonials (real ones come later).

export const business = {
  name: 'Home & Garden Cleaning Services',
  city: 'Columbus',
  state: 'OH',
  address: '3917 Cypress Club Way',
  zip: '43219',
  since: 2022,
  hours: [
    { days: 'Monday – Friday', time: '8:00 AM – 6:00 PM' },
    { days: 'Saturday', time: '9:00 AM – 4:00 PM' },
  ],
};

export const images = {
  hero: '/images/img01.jpg',
  logoSymbol: '/brand/logo-symbol.svg',
  logoWordmark: '/brand/logo-wordmark.svg',
};

export const trustItems = [
  { title: `Since ${business.since}`, text: 'Serving Columbus homes & businesses' },
  { title: 'Columbus, OH', text: 'Local team, local pride' },
  { title: 'Home + Garden', text: 'Inside and out, one team' },
  { title: 'Residential & Commercial', text: 'Houses, offices & retail' },
];

export const services = [
  {
    name: 'House Cleaning',
    blurb:
      'Regular maintenance cleaning that keeps your home spotless — every corner, on a rhythm that fits your life.',
    points: ['Kitchens & bathrooms detailed', 'Floors, surfaces & dusting', 'Recurring visits available'],
  },
  {
    name: 'Deep Cleaning',
    blurb:
      'A comprehensive, top-to-bottom clean that reaches every nook and cranny. Perfect for move-ins, move-outs and seasonal resets.',
    points: ['Move-in / move-out ready', 'Seasonal deep reset', 'Hard-to-reach areas included'],
  },
  {
    name: 'Garden Cleaning',
    blurb:
      'Professional garden maintenance and cleaning, so your outdoor spaces stay as beautiful and welcoming as the inside.',
    points: ['Outdoor areas refreshed', 'Paths, patios & beds tidied', 'Curb appeal, handled'],
  },
  {
    name: 'Commercial Cleaning',
    blurb:
      'Reliable cleaning for offices, retail spaces and commercial properties — a pristine environment your clients notice.',
    points: ['Offices & retail spaces', 'Consistent, scheduled service', 'Professional presentation'],
  },
];

export const results = {
  slider: {
    title: 'Carpet cleaning',
    caption: 'Carpet cleaning — stain lifted, pile refreshed, room bright again.',
    before: '/images/before01.jpg',
    after: '/images/after01.jpg',
    beforeAlt: 'Carpet before cleaning, with a visible stain',
    afterAlt: 'Same carpet after cleaning, stain removed',
  },
  cards: [
    {
      title: 'Sofa & upholstery',
      text: 'Fabric, cushions and the spots daily life leaves behind — detailed by hand.',
      image: '/images/before02.jpg',
      alt: 'Sofa upholstery before a deep clean',
    },
    {
      title: 'Windows that disappear',
      text: 'Glass, frames and sills finished streak-free, at home or at the office.',
      image: '/images/after03.jpg',
      alt: 'Commercial windows after cleaning, crystal clear',
    },
  ],
};

export const steps = [
  {
    title: 'Tell us about your space',
    text: 'Send a free quote request with your service, property type and anything we should know.',
  },
  {
    title: 'We confirm the details',
    text: 'We review your request and confirm scope and timing that fit your schedule.',
  },
  {
    title: 'Enjoy the fresh',
    text: 'Our team arrives on time and leaves your home, garden or workplace spotless.',
  },
];

export const faqs = [
  {
    q: 'Which areas do you serve?',
    a: 'We clean residential and commercial properties in Columbus, OH. Share your address or ZIP code in the quote request and we will confirm coverage.',
  },
  {
    q: 'What is the difference between house cleaning and deep cleaning?',
    a: 'House cleaning is regular maintenance that keeps a lived-in home spotless. Deep cleaning is a comprehensive, top-to-bottom reset — ideal for move-ins, move-outs and seasonal refreshes.',
  },
  {
    q: 'Do you clean both homes and businesses?',
    a: 'Yes. We care for houses and gardens as well as offices, retail spaces and other commercial properties.',
  },
  {
    q: 'How do I get a price?',
    a: 'Send the free quote form below with your service and property type. Pricing depends on the size and condition of the space, so we confirm the details with you before any commitment.',
  },
];
