// Brand contact details from the brochure. One place to change them.
export const PHONES = ['+91 87805 72069', '+91 98255 73657', '+91 98252 19730']
// ponytail: assumes the first brochure number is on WhatsApp; confirm with client.
export const WHATSAPP = '918780572069'
export const waLink = (text = 'Hi Rangvanat, I would like to know more.') => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`
export const EMAIL = 'rangvanat@gmail.com'
export const INSTAGRAM = 'https://instagram.com/rangvanat'
export const ADDRESS = 'Laxmi Gopal Complex, B-H-1, 2nd Floor, Dhamdod Naka, Kadod Road, Bardoli 394601, Dist. Surat, Gujarat'
export const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Laxmi Gopal Complex, Kadod Road, Bardoli 394601`)}`

// Ways to browse besides category: used by the Shop menu and the Home page. `q` is a catalog search term.
export const CRAFTS = [
  { label: 'Hand painted', q: 'painted', img: 'rvc-02' },
  { label: 'Hand embroidery', q: 'embroidery', img: 'rvc-04' },
  { label: 'Heritage prints', q: 'print', img: 'rvdt-04' },
  { label: 'Mirror work', q: 'mirror', img: 'rvj-06' },
]
export const STORIES = [
  { label: 'Krishna', q: 'krishna' }, { label: 'Ramayana', q: 'ramayana' }, { label: 'Shankh', q: 'shankh' },
  { label: 'Seven Chakra', q: 'chakra' }, { label: 'Charkha', q: 'charkha' }, { label: 'Tree of Life', q: 'tree' },
]
