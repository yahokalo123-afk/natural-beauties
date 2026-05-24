import { Category, Product, Review, Combo, Banner } from './types';
import brandBannerImg from './assets/images/brand_banner_1779610722775.png';

export const categories: Category[] = [
  { id: '1', name: 'Sun Protection', imageUrl: 'https://images.unsplash.com/photo-1556228578-8d89f6aca8d3?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '2', name: 'Skin Care', imageUrl: 'https://images.unsplash.com/photo-1615397323381-805172087eb4?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '3', name: 'Make up', imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '4', name: 'Lip Care', imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '5', name: 'Hair Care', imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '6', name: 'Eyes Care', imageUrl: 'https://images.unsplash.com/photo-1512496015851-a1cbf2155171?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '7', name: 'Bath & Body', imageUrl: 'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&q=80&w=300&h=300' },
  { id: '8', name: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1599305090598-fe179d501227?auto=format&fit=crop&q=80&w=300&h=300' },
];

export const initialProducts: Product[] = [
  {
    id: 'p1',
    name: 'COSRX Salicylic Acid Cleanser',
    price: 12.99,
    originalPrice: 16.50,
    imageUrl: 'https://images.unsplash.com/photo-1629198688000-71f23e745b6e?auto=format&fit=crop&q=80&w=400&h=500',
    categoryId: '2', // Skin Care
  },
  {
    id: 'p2',
    name: 'SKIN1004 Madagascar Centella Ampoule',
    price: 18.50,
    originalPrice: 24.00,
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400&h=500',
    categoryId: '2', // Skin Care
  },
  {
    id: 'p3',
    name: 'Nivea Sun Protect Super Water Gel Screen',
    price: 15.00,
    originalPrice: 20.00,
    imageUrl: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&q=80&w=400&h=500',
    categoryId: '1', // Sun Protection
  },
  {
    id: 'p4',
    name: 'Laneige Lip Sleeping Mask',
    price: 20.00,
    originalPrice: 28.00,
    imageUrl: 'https://images.unsplash.com/photo-1629198725899-73eafb863764?auto=format&fit=crop&q=80&w=400&h=500',
    categoryId: '4', // Lip Care
  },
  {
    id: 'p5',
    name: 'Rare Beauty Soft Pinch Liquid Blush',
    price: 23.00,
    originalPrice: 28.00,
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400&h=500',
    categoryId: '3', // Make up
  },
  {
    id: 'p6',
    name: 'Olaplex No. 7 Bonding Oil',
    price: 30.00,
    originalPrice: 35.00,
    imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&q=80&w=400&h=500',
    categoryId: '5', // Hair Care
  }
];

export const initialReviews: Review[] = [
  {
    id: 'r1',
    productName: 'Thanakha Face Pack',
    customerName: 'Sarah J.',
    comment: 'Absolutely love this face pack! It leaves my skin feeling so soft and glowing. Will definitely repurchase.',
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400&h=500',
    isVisible: true,
  },
  {
    id: 'r2',
    productName: 'Vitamin C Serum',
    customerName: 'Aisha K.',
    comment: 'I can see a noticeable difference in my skin tone since using this serum. Dark spots are fading and my skin looks brighter.',
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400&h=500',
    isVisible: true,
  }
];

export const initialCombos: Combo[] = [
  {
    id: 'c1',
    title: 'Glowing Skin Essentials',
    productIds: ['p1', 'p2'],
    originalPrice: 31.49,
    discountPrice: 24.99,
    images: [
      'https://images.unsplash.com/photo-1629198688000-71f23e745b6e?auto=format&fit=crop&q=80&w=400&h=500',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400&h=500'
    ],
    createdAt: 1716541200000
  },
  {
    id: 'c2',
    title: 'Ultimate Sun & Lip Defense',
    productIds: ['p3', 'p4'],
    originalPrice: 35.00,
    discountPrice: 28.50,
    images: [
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&q=80&w=400&h=500',
      'https://images.unsplash.com/photo-1629198725899-73eafb863764?auto=format&fit=crop&q=80&w=400&h=500'
    ],
    createdAt: 1716541200000
  }
];

export const initialBanners: Banner[] = [
  {
    id: 'b1',
    url: brandBannerImg,
    heading: 'Glow With Confidence',
    subheading: 'Discover our new organic skincare line.',
    cta: 'Shop Skincare',
    categoryId: '2'
  },
  {
    id: 'b2',
    url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&q=80&w=1600&h=600',
    heading: 'Perfect Your Look',
    subheading: 'Premium cosmetics for everyday beauty.',
    cta: 'Explore Makeup',
    categoryId: '3'
  }
];
