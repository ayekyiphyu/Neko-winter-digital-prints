export type CategoryId = 'myanmar' | 'winter' | 'love' | 'cute';

export interface Category {
  id: CategoryId;
  label: string;
  labelMy: string;
  emoji: string;
}

export const CATEGORIES: Category[] = [
  { id: 'myanmar', label: 'Myanmar New Year', labelMy: 'မြန်မာ နှစ်သစ်', emoji: '🛕' },
  { id: 'winter', label: 'Winter', labelMy: 'ဆောင်းရာသီ', emoji: '❄️' },
  { id: 'love', label: 'Love', labelMy: 'အချစ်', emoji: '💕' },
  { id: 'cute', label: 'Cute', labelMy: 'ချစ်စရာ', emoji: '🐾' },
];

export interface Design {
  id: string;
  number: number;
  name: string;
  category: CategoryId;
  src: string;
  alt: string;
  /** This design's own back side. Designs without one use BACK_TEMPLATE. */
  back?: ProductImage;
}

// Web-sized previews (900x1200, 3:4 portrait) of the postcard designs.
// To move a design to another category, change its `category` here.
export const DESIGNS: Design[] = [
  {
    id: 'winter-wonderland',
    number: 1,
    name: 'Winter Wonderland',
    category: 'winter',
    src: '/images/postcard-1.jpg',
    alt: 'Tabby kitten in a scarf by a snowy cottage window',
  },
  {
    id: 'cocoa-time',
    number: 2,
    name: 'Cocoa Time',
    category: 'winter',
    src: '/images/postcard-5.jpg',
    alt: 'Happy Winter! Kitten hugging a mug of hot cocoa',
  },
  {
    id: 'frosty-window',
    number: 3,
    name: 'Frosty Window',
    category: 'winter',
    src: '/images/postcard-6.jpg',
    alt: 'Kitten in a red scarf beside a warm cup by the frosty window',
  },
  {
    id: 'panda-bear-heart',
    number: 4,
    name: 'Panda & Bear Heart',
    category: 'love',
    src: '/images/postcard-3.jpg',
    alt: 'Panda and bear sharing a pink heart in a flower meadow',
  },
  {
    id: 'blossom-birds',
    number: 5,
    name: 'Blossom Birds',
    category: 'cute',
    src: '/images/postcard-2.jpg',
    alt: 'Two long-tailed tits on a cherry blossom branch with a teacup',
  },
  {
    id: 'book-birds',
    number: 6,
    name: 'Tea & Books',
    category: 'cute',
    src: '/images/postcard-4.jpg',
    alt: 'Long-tailed tits on a stack of pastel books with tea and flowers',
  },
  {
    id: 'shwedagon-new-year',
    number: 7,
    name: 'Shwedagon New Year',
    category: 'myanmar',
    src: '/images/postcard-7.jpg',
    alt: 'နှစ်သစ်မင်္ဂလာ — Happy New Year: the golden Shwedagon Pagoda under falling snow at dusk',
  },
  {
    id: 'golden-rock',
    number: 8,
    name: 'Golden Rock',
    category: 'myanmar',
    src: '/images/postcard-8.jpg',
    alt: 'ကျိုက်ထီးရိုး စေတီတော် — Peace & Blessings: Kyaiktiyo Golden Rock Pagoda at a snowy sunrise',
    back: {
      src: '/images/back-golden-rock.jpg',
      alt: 'Golden Rock postcard back with a Kyaiktiyo stamp, gold divider, To: address lines and postal-code boxes',
    },
  },
  {
    id: 'inle-lake',
    number: 9,
    name: 'Inle Lake',
    category: 'myanmar',
    src: '/images/postcard-9.jpg',
    alt: 'အင်းလေးကန် — New Year Wishes from Inle Lake: a fisherman with a conical net in his boat by stilt houses',
    back: {
      src: '/images/back-inle-lake.jpg',
      alt: 'Inle Lake postcard back with a fisherman stamp, gold divider, To: address lines and postal-code boxes',
    },
  },
];

export interface ProductImage {
  src: string;
  alt: string;
}

export const BACK_TEMPLATE: ProductImage = {
  src: '/images/back-template.jpg',
  alt: 'Postcard back side with a cozy winter cat, To: address lines and divider',
};

export interface Product {
  id: 'full-pack' | 'single-card';
  name: string;
  subtitle: string;
  priceMmk: number;
  priceJpy?: number;
  description: string;
  badge?: string;
  items: string[];
  /** How many designs the buyer picks from the collection for this option. */
  designCount: number;
}

const SINGLE_PRICE_MMK = 1500;

/** How many designs the buyer chooses for the Full Collection pack. */
export const PACK_SIZE = 5;

export const PRODUCTS: Product[] = [
  {
    id: 'full-pack',
    name: `Full Collection (${PACK_SIZE} Digital Postcards)`,
    subtitle: `ကြိုက်နှစ်သက်ရာ ဒီဇိုင်း ${PACK_SIZE} မျိုး ရွေးချယ်ပါ`,
    priceMmk: 5000,
    priceJpy: 1200,
    badge: 'Best Value',
    description: `Choose any ${PACK_SIZE} designs from the collection above as high-resolution printable PDF/PNG files, plus matching back-side templates.`,
    items: [
      `${PACK_SIZE} Front Illustrations of Your Choice`,
      'Matching Back-Side Templates',
      'Bonus Phone Wallpapers',
    ],
    designCount: PACK_SIZE,
  },
  {
    id: 'single-card',
    name: 'Single Design (1 Digital Postcard)',
    subtitle: 'ကြိုက်နှစ်သက်ရာ ၁ ရွက် ရွေးချယ်ပါ',
    priceMmk: SINGLE_PRICE_MMK,
    priceJpy: 300,
    description: 'Pick any one design from the collection above.',
    items: ['1 Front Illustration (Print-ready)', '1 Matching Back-Side Template'],
    designCount: 1,
  },
];

/** What the full pack would cost if its designs were bought one by one. */
export const FULL_PACK_REGULAR_MMK = PACK_SIZE * SINGLE_PRICE_MMK;

export function getProduct(id: string | null | undefined): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getDesign(id: string | null | undefined): Design | undefined {
  return DESIGNS.find((d) => d.id === id);
}

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!;
}

export const KPAY_INFO = {
  accountName: 'Neko Winter Studio',
  phoneNumber: '09-XXX-XXX-XXX', // Replace with your real KPay number
  verificationNote:
    'ငွေလွှဲပြေစာ စစ်ဆေးပြီးမှ (မိနစ် ၃၀ မှ ၂ နာရီအတွင်း) Digital ဖိုင်ကို ပို့ဆောင်ပေးပါမည်။',
};
