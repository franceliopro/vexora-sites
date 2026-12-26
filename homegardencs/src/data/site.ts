// Central content/data for the site — update services, hours, address
// and images HERE, in one place. Facts verified from homegardencs.com
// on 2026-12-26 (phone is published there under "Text Messages";
// no email/social published). Do not invent testimonials.

export const business = {
  name: 'Home & Garden Cleaning Services',
  city: 'Columbus',
  state: 'OH',
  address: '3917 Cypress Club Way',
  zip: '43219',
  since: 2022,
  phoneDisplay: '+1 (614) 957-9721',
  phoneHref: 'tel:+16149579721',
  smsHref: 'sms:+16149579721',
  hours: [
    { days: 'Monday – Friday', time: '8:00 AM – 6:00 PM' },
    { days: 'Saturday', time: '9:00 AM – 4:00 PM' },
  ],
};

export const images = {
  hero: '/images/hero.jpg',
  logoSymbol: '/brand/logo-symbol.webp',
  logoWordmark: '/brand/logo-wordmark.webp',
};

export const trustItems = [
  { title: `Since ${business.since}`, text: 'Serving Columbus businesses & venues' },
  { title: 'Columbus, OH', text: 'Local team, local pride' },
  { title: 'Commercial First', text: 'Offices, clubs & event spaces' },
  { title: 'Janitorial & Facility', text: 'Scheduled care, spotless results' },
];

// Commercial/facility cleaning leads (owner's current focus: event
// venues, clubs, corporate environments). House/deep/garden remain
// listed pending the final service list confirmation with the owner.
export const services = [
  {
    name: 'Commercial Cleaning',
    blurb:
      'Janitorial and facility cleaning for offices, clubs, event venues and retail — a pristine environment your clients and guests notice.',
    points: ['Offices, clubs & event venues', 'Before/after-event resets', 'Consistent, scheduled service'],
  },
  {
    name: 'Deep Cleaning',
    blurb:
      'A comprehensive, top-to-bottom clean that reaches every nook and cranny. Perfect for venue turnovers, move-ins, move-outs and seasonal resets.',
    points: ['Venue & office turnovers', 'Seasonal deep reset', 'Hard-to-reach areas included'],
  },
  {
    name: 'House Cleaning',
    blurb:
      'Regular maintenance cleaning that keeps your home spotless — every corner, on a rhythm that fits your life.',
    points: ['Kitchens & bathrooms detailed', 'Floors, surfaces & dusting', 'Recurring visits available'],
  },
  {
    name: 'Garden Cleaning',
    blurb:
      'Professional garden maintenance and cleaning, so your outdoor spaces stay as beautiful and welcoming as the inside.',
    points: ['Outdoor areas refreshed', 'Paths, patios & beds tidied', 'Curb appeal, handled'],
  },
];

export const results = {
  pairs: [
    {
      id: 'carpet',
      title: 'Carpet cleaning',
      caption: 'Carpet cleaning — stain lifted, pile refreshed, room bright again.',
      before: '/images/before01.jpg',
      after: '/images/after01.jpg',
      beforeAlt: 'Carpet before cleaning, with a visible stain',
      afterAlt: 'Same carpet after cleaning, stain removed',
    },
    {
      id: 'sofa',
      title: 'Sofa & upholstery',
      caption: 'Sofa & upholstery — fabric and cushions detailed by hand.',
      before: '/images/before02.jpg',
      after: '/images/after02.jpg',
      beforeAlt: 'Sofa upholstery before a deep clean',
      afterAlt: 'Same sofa after cleaning, fresh and bright',
    },
    {
      id: 'windows',
      title: 'Window cleaning',
      caption: 'Window cleaning — glass finished streak-free, light pouring in.',
      before: '/images/before03.jpg',
      after: '/images/after03.jpg',
      beforeAlt: 'Commercial windows before cleaning, dull and streaked',
      afterAlt: 'Same windows after cleaning, crystal clear',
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
    a: 'We clean commercial spaces — offices, clubs, event venues and retail — across Columbus, OH, and still care for homes and gardens. Share your address or ZIP code in the quote request and we will confirm coverage.',
  },
  {
    q: 'What is the difference between house cleaning and deep cleaning?',
    a: 'House cleaning is regular maintenance that keeps a lived-in home spotless. Deep cleaning is a comprehensive, top-to-bottom reset — ideal for move-ins, move-outs and seasonal refreshes.',
  },
  {
    q: 'Do you clean both businesses and homes?',
    a: 'Yes — commercial and facility cleaning is our main focus today, and we still care for houses and gardens. Tell us about your space and we will confirm.',
  },
  {
    q: 'How do I get a price?',
    a: 'Send the free quote form below with your service and property type. Pricing depends on the size and condition of the space, so we confirm the details with you before any commitment.',
  },
];
