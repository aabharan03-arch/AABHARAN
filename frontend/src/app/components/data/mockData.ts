import cover from "../asserts/cover2.jpeg"
import cover1 from "../asserts/cover1.jpeg"
import cover3 from "../asserts/cover3.jpg"
import cover4 from "../asserts/cover4.jpg"
import cover5 from "../asserts/cover5.jpg"



export interface Branch {
  id: string;
  name: string;
  managerName: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  mapUrl: string;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  logo: string;
  coverBanner: string;
  about: string;
  contactNumber: string;
  whatsapp: string;
  email: string;
  website: string;
  socialLinks: { instagram?: string; facebook?: string };
  branches: Branch[];
  gallery: string[];
  featured: boolean;
  city: string;
  distance?: number;
}

export interface Product {
  id: string;
  storeId: string;
  storeName: string;
  storeLogo: string;
  name: string;
  category: string;
  metalType: string;
  purity: string;
  weight?: string;
  description: string;
  images: string[];
  featured: boolean;
  displayOrder: number;
  views: number;
}

export interface Enquiry {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  productId: string;
  productName: string;
  message: string;
  date: string;
  status: 'New' | 'In Progress' | 'Contacted' | 'Closed';
}

export const CATEGORIES = [
  'All',
  'Rings',
  'Earrings',
  'Bali',
  'Chain',
  'Pendants',
  'Pendant Set',
  'Mangalsutra',
  'Spectacles',
  'Chain Set',
  'Necklace',
  'Bangles',
  'Nose Pins/Rings',
  'Maang Tikka',
  'Bracelets',
  'Ear Chain',
  'Armlet',
  'Long Set',
  'Kamarband',
  'Anklet / Toe Rings',
  'Gents Kada / Bracelets',
  'Watches',
  'Cufflinks',
  'Coins',
  'Others',
  'Pen',
  'Electroforming Jewellery',
];

export const METAL_TYPES = [
  'All', '22K Gold', '24K Gold', '18K Gold', 'Silver', 'Sterling Silver',
  'Diamond', 'Platinum',
  '80 Hall Mark', '92.5 Hall Mark', '999 Hall mark',
];

export const PRODUCTS: Product[] = [];
export const ENQUIRIES: Enquiry[] = [];

export const PROMOTIONAL_BANNERS = [
  { id: 1, title: 'Wedding Season Sale', subtitle: 'Up to 20% off on Bridal Collections', cta: 'Explore Now', image: 'https://images.unsplash.com/photo-1774625285392-13cbbc6ee8c9?w=1400&h=320&fit=crop&q=80', color: '#1d4ed8' },
  { id: 2, title: 'Akshaya Tritiya Offers', subtitle: 'Celebrate prosperity with gold. Special rates available.', cta: 'View Offers', image: 'https://images.unsplash.com/photo-1611107683227-e9060eccd846?w=1400&h=320&fit=crop&q=80', color: '#1e40af' },
  { id: 3, title: 'New Diamond Collection', subtitle: 'Discover our exclusive diamond jewellery for every occasion', cta: 'Shop Diamond', image: 'https://images.unsplash.com/photo-1769857879388-df93b4c96bca?w=1400&h=320&fit=crop&q=80', color: '#1d4ed8' },
];

export const HERO_SLIDES = [
  {
    id: 1,
    title: 'Jewellery That Feels Like Forever',
    subtitle: 'Handcrafted masterpieces from India’s most celebrated jewellers — made to be worn, treasured, and passed down.',
    cta: 'Explore Collections',
    image:cover5
    },
  {
    id: 2,
    title: 'Diamonds That Steal the Spotlight',
    subtitle: 'Ethically sourced, brilliantly cut diamonds set in designs that turn every moment into a celebration.',
    cta: 'Shop Diamonds',
    image: cover
  },
  {
  id: 5,
  title: 'Everyday Luxury, Elevated',
  subtitle: 'Lightweight, stackable, and stunning pieces designed for the modern woman who wants beauty without compromise.',
  cta: 'Shop Daily Wear',
  image: cover3},
  {
    id: 4,
    title: 'Gold That Carries Generations',
    subtitle: '22K and 18K pure gold jewellery crafted for tradition, festivals, and everyday elegance.',
    cta: 'Discover Gold',
    image: cover4
  },
  {
    id: 5,
    title: 'Everyday Luxury, Elevated',
    subtitle: 'Lightweight, stackable, and stunning pieces designed for the modern woman who wants beauty without compromise.',
    cta: 'Shop Daily Wear',
    image: cover1
  },
];