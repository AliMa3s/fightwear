/**
 * Seed data loaded on the first visit (and after "Demo resetten").
 * Demo accounts all use the password "demo1234" (stored as a PBKDF2 hash).
 */
import { siteConfig } from '@/config/site';
import { ONE_SIZE_ID, variantIdFromLabel } from '@/lib/catalog';
import type { StoredUser } from '@/lib/data/users';
import { includedVat } from '@/lib/format';
import { getPrice } from '@/lib/pricing';
import type {
  CustomerType,
  DeliveryMethod,
  Order,
  OrderLine,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductImage,
  ProductVariant,
  ShippingAddress,
} from '@/lib/types';

/** Bump when the seed data changes: browsers with older demo data start fresh. */
export const SEED_VERSION = 2;

/** The hoodie carries the shop's name (renamed together with the shop, see lib/data/storage.ts). */
export const BRAND_HOODIE_NAME = `${siteConfig.name} Zip Hoodie`;
export const BRAND_TEE_NAME = `${siteConfig.name} T-shirt`;
export const BRAND_PULLOVER_NAME = `${siteConfig.name} Hoodie`;
export const STARTER_SET_ID = 'starterset-kickboksen';

const DAY = 24 * 60 * 60 * 1000;

const sizes = (entries: Array<[label: string, stock: number]>): ProductVariant[] =>
  entries.map(([label, stock]) => ({ id: variantIdFromLabel(label), label, stock }));

const oneSize = (stock: number): ProductVariant[] => [{ id: ONE_SIZE_ID, label: 'Eén maat', stock }];

const photo = (slot: string, alt: string): ProductImage => ({ kind: 'static', src: `products/${slot}`, alt });

type SeedProduct = Omit<Product, 'createdAt' | 'updatedAt'> & { ageDays: number };

const PRODUCTS: SeedProduct[] = [
  // ——— Handschoenen ———
  {
    id: 'pro-sparring-bokshandschoenen',
    name: 'Pro Sparring Bokshandschoenen',
    category: 'handschoenen',
    description:
      'Onze stevigste sparringhandschoen. Een meerlaagse schuimkern vangt de klappen op — voor jou én je sparringpartner — en de lange klittenbandsluiting geeft je pols extra steun.\n\nDe ademende voering blijft koel tijdens lange trainingen. Ideaal voor kickboksen, boksen en Muay Thai.',
    images: [
      photo('gloves-black-1', 'Zwarte leren bokshandschoenen op een ringvloer'),
      photo('gloves-black-2', 'Bokser traint met zwarte bokshandschoenen in een donkere gym'),
    ],
    price: 6995,
    discount: { memberPrice: 5995, staffPrice: 5495 },
    variantKind: 'gewicht',
    variants: sizes([
      ['10 oz', 6],
      ['12 oz', 9],
      ['14 oz', 7],
      ['16 oz', 3],
    ]),
    visible: true,
    badge: null,
    sortOrder: 1,
    ageDays: 120,
  },
  {
    id: 'velocity-muay-thai-handschoenen',
    name: 'Velocity Muay Thai Handschoenen',
    category: 'handschoenen',
    description:
      'Thaise stijl met een compacte vuist en een flexibele handpalm, zodat clinchen en catchen vlot gaan. Synthetisch leer in lichtgrijs, met extra vulling op de knokkels.\n\nEen handschoen die meegaat van je eerste les tot je eerste wedstrijd.',
    images: [photo('gloves-white-1', 'Lichtgrijze Muay Thai handschoenen')],
    price: 7995,
    discount: { memberPrice: 7195, staffPrice: 6495 },
    variantKind: 'gewicht',
    variants: sizes([
      ['10 oz', 5],
      ['12 oz', 6],
      ['14 oz', 4],
      ['16 oz', 2],
    ]),
    visible: true,
    badge: 'nieuw',
    sortOrder: 2,
    ageDays: 6,
  },
  {
    id: 'strike-trainingshandschoenen',
    name: 'Strike Trainingshandschoenen',
    category: 'handschoenen',
    description:
      'Allround trainingshandschoen voor wie twee of drie keer per week traint. Duurzaam synthetisch leer, een voorgevormde vuist en een brede sluiting die je ook alleen snel dichtmaakt.\n\nPerfect voor zakwerk, pads en lichte sparring.',
    images: [
      photo('gloves-red-1', 'Rode bokshandschoenen op het gras'),
      photo('gloves-red-2', 'Rode bokshandschoen raakt een handpad'),
    ],
    price: 4995,
    discount: { memberPrice: 4495, staffPrice: 3995 },
    variantKind: 'gewicht',
    variants: sizes([
      ['10 oz', 8],
      ['12 oz', 10],
      ['14 oz', 2],
      ['16 oz', 0],
    ]),
    visible: true,
    badge: 'sale',
    sortOrder: 3,
    ageDays: 200,
  },
  {
    id: 'junior-bokshandschoenen',
    name: 'Junior Bokshandschoenen',
    category: 'handschoenen',
    description:
      'Lichte handschoenen in roze en wit voor jonge vechters van 5 tot 14 jaar. Extra zachte vulling, een korte manchet die kinderen zelf kunnen sluiten en een binnenkant die makkelijk droogt.',
    images: [photo('gloves-kids-1', 'Roze bokshandschoenen voor kinderen')],
    price: 2995,
    discount: { memberPrice: 2595, staffPrice: 2395 },
    variantKind: 'gewicht',
    variants: sizes([
      ['6 oz', 8],
      ['8 oz', 6],
      ['10 oz', 5],
    ]),
    visible: true,
    badge: null,
    sortOrder: 9,
    ageDays: 90,
  },

  // ——— Kleding ———
  {
    id: 'fightwear-t-shirt',
    name: BRAND_TEE_NAME,
    category: 'kleding',
    description:
      'Ons eigen shirt. Zacht, stevig katoen met een rechte pasvorm die mooi blijft, ook na veel wasbeurten.\n\nVoor op training, op wedstrijddagen of gewoon in het weekend.',
    images: [
      photo('tee-black-1', 'Twee effen zwarte T-shirts aan een hanger'),
      photo('tee-black-2', 'Man in een effen zwart T-shirt'),
    ],
    price: 2495,
    discount: { memberPrice: 1995, staffPrice: 1495 },
    variantKind: 'maat',
    variants: sizes([
      ['XS', 5],
      ['S', 9],
      ['M', 12],
      ['L', 10],
      ['XL', 7],
      ['XXL', 4],
      ['116', 5],
      ['128', 6],
      ['140', 7],
      ['152', 5],
      ['164', 4],
    ]),
    visible: true,
    badge: null,
    sortOrder: 4,
    ageDays: 150,
  },
  {
    id: 'fightwear-hoodie',
    name: BRAND_PULLOVER_NAME,
    category: 'kleding',
    description:
      'Warme hoodie met een geborstelde binnenkant, een ruime kangoeroezak en een dubbel gevoerde kap.\n\nHét stuk om in op te warmen of om na de training warm naar huis te gaan.',
    images: [
      photo('hoodie-black-1', 'Effen zwarte hoodie op een paspop'),
      photo('hoodie-black-2', 'Persoon in een zwarte hoodie met kap'),
    ],
    price: 5495,
    discount: { memberPrice: 4795, staffPrice: 4295 },
    variantKind: 'maat',
    variants: sizes([
      ['XS', 4],
      ['S', 6],
      ['M', 8],
      ['L', 6],
      ['XL', 5],
      ['XXL', 1],
      ['128', 4],
      ['140', 5],
      ['152', 4],
      ['164', 4],
    ]),
    visible: true,
    badge: null,
    sortOrder: 5,
    ageDays: 100,
  },
  {
    id: 'performance-training-tee',
    name: 'Performance Training Tee',
    category: 'kleding',
    description:
      'Licht, sneldrogend en ademend wit shirt dat zweet afvoert tijdens de zwaarste rondes. Platte naden, zodat niets schuurt onder je bescherming of tijdens het clinchen.',
    images: [photo('tee-performance-1', 'Wit sportshirt aan een hanger')],
    price: 2995,
    discount: null,
    variantKind: 'maat',
    variants: sizes([
      ['XS', 4],
      ['S', 6],
      ['M', 8],
      ['L', 8],
      ['XL', 5],
      ['XXL', 4],
    ]),
    visible: true,
    badge: 'nieuw',
    sortOrder: 6,
    ageDays: 4,
  },
  {
    id: 'fight-zip-hoodie',
    name: BRAND_HOODIE_NAME,
    category: 'kleding',
    description:
      'Hoodie met een volledige rits en zakken waarin je sleutels veilig zitten. Getailleerde pasvorm in een soepele katoenmix die niet uitlubbert.',
    images: [photo('hoodie-zip-grey-1', 'Model in een grijze hoodie met rits')],
    price: 5995,
    discount: null,
    variantKind: 'maat',
    variants: sizes([
      ['XS', 4],
      ['S', 5],
      ['M', 6],
      ['L', 6],
      ['XL', 4],
      ['XXL', 0],
    ]),
    visible: true,
    badge: 'nieuw',
    sortOrder: 7,
    ageDays: 9,
  },
  {
    id: 'trainingsshort',
    name: 'Trainingsshort',
    category: 'kleding',
    description:
      'Zachte, lichte short met een brede elastische tailleband en steekzakken. Ideaal voor de warming-up, conditietraining of gewoon na de les.',
    images: [photo('shorts-kickbox-1', 'Zwarte trainingsshort')],
    price: 3495,
    discount: { memberPrice: 2995, staffPrice: 2695 },
    variantKind: 'maat',
    variants: sizes([
      ['XS', 4],
      ['S', 6],
      ['M', 7],
      ['L', 6],
      ['XL', 4],
      ['XXL', 4],
      ['140', 4],
      ['152', 5],
      ['164', 4],
    ]),
    visible: true,
    badge: null,
    sortOrder: 8,
    ageDays: 75,
  },
  {
    id: 'oversized-t-shirt-train-hard',
    name: 'Oversized T-shirt Train Hard',
    category: 'kleding',
    description:
      'Ruim gesneden shirt in zwaar katoen (240 g/m²) met verlaagde schouders. Voor en na de training — of gewoon omdat het goed zit.',
    images: [photo('tee-oversized-1', 'Model in een wit oversized T-shirt')],
    price: 3295,
    discount: null,
    variantKind: 'maat',
    variants: sizes([
      ['XS', 4],
      ['S', 5],
      ['M', 7],
      ['L', 6],
      ['XL', 4],
      ['XXL', 4],
    ]),
    visible: true,
    badge: null,
    sortOrder: 10,
    ageDays: 45,
  },
  {
    id: 'muay-thai-short-siam',
    name: 'Muay Thai Short Siam',
    category: 'kleding',
    description:
      'Traditionele Thaise short in glanzend satijn met een brede tailleband. Extra kort gesneden, zodat je vrij kan trappen en knieën.',
    images: [photo('shorts-muaythai-red-1', 'Rode Muay Thai-short met gouden Thaise letters')],
    price: 3995,
    discount: null,
    variantKind: 'maat',
    variants: sizes([
      ['XS', 4],
      ['S', 5],
      ['M', 6],
      ['L', 5],
      ['XL', 4],
      ['128', 4],
      ['140', 5],
      ['152', 4],
    ]),
    visible: true,
    badge: 'nieuw',
    sortOrder: 11,
    ageDays: 12,
  },
  {
    id: 'kids-t-shirt-little-fighter',
    name: 'Kids T-shirt Little Fighter',
    category: 'kleding',
    description:
      'Stevig katoenen shirt voor de kidslessen. Wasbaar op 40 °C en gemaakt om lang mee te gaan — ook na heel veel trainingen.',
    images: [photo('tee-kids-1', 'Wit kindershirt')],
    price: 1795,
    discount: { memberPrice: 1495, staffPrice: 1295 },
    variantKind: 'maat',
    variants: sizes([
      ['116', 6],
      ['128', 8],
      ['140', 7],
      ['152', 5],
      ['164', 4],
    ]),
    visible: true,
    badge: null,
    sortOrder: 12,
    ageDays: 60,
  },
  {
    id: 'muay-thai-short-classic',
    name: 'Muay Thai Short Classic',
    category: 'kleding',
    description:
      'De klassieker in zwart satijn met gouden Thaise letters. Lichtgewicht, sterk gestikt en gemaakt voor duizenden trappen.',
    images: [photo('shorts-muaythai-black-1', 'Zwarte Muay Thai-short met gouden Thaise letters')],
    price: 3495,
    discount: null,
    variantKind: 'maat',
    variants: sizes([
      ['XS', 4],
      ['S', 5],
      ['M', 2],
      ['L', 4],
      ['XL', 4],
    ]),
    visible: true,
    badge: 'sale',
    sortOrder: 14,
    ageDays: 240,
  },

  // ——— Bescherming ———
  {
    id: 'scheenbeschermers-pro',
    name: 'Scheenbeschermers Pro',
    category: 'bescherming',
    description:
      'Scheen- en wreefbeschermers met een dikke schuimlaag en een anatomische vorm die niet verschuift. Twee brede klittenbanden en een elastische voetlus houden alles op zijn plaats.',
    images: [photo('shin-guards-1', 'Scheenbeschermers (voorlopige afbeelding)')],
    price: 6495,
    discount: { memberPrice: 5795, staffPrice: 5295 },
    variantKind: 'maat',
    variants: sizes([
      ['S', 4],
      ['M', 6],
      ['L', 5],
      ['XL', 4],
    ]),
    visible: true,
    badge: null,
    sortOrder: 13,
    ageDays: 110,
  },
  {
    id: 'hoofdbeschermer-vizier',
    name: 'Hoofdbeschermer met Vizier',
    category: 'bescherming',
    description:
      'Hoofdbeschermer met een doorzichtig vizier dat neus en tanden extra beschermt — ideaal voor jongeren en beginners die leren sparren. Verstelbaar aan de achterkant en met een zachte binnenvoering.',
    images: [photo('headgear-1', 'Donkerblauwe hoofdbeschermer met transparant vizier')],
    price: 5995,
    discount: { memberPrice: 5395, staffPrice: 4995 },
    variantKind: 'maat',
    variants: sizes([
      ['S', 2],
      ['M', 5],
      ['L', 4],
    ]),
    visible: true,
    badge: null,
    sortOrder: 15,
    ageDays: 130,
  },
  {
    id: 'gebitsbeschermer',
    name: 'Gebitsbeschermer',
    category: 'bescherming',
    description:
      'Kookbare gebitsbeschermer die je thuis zelf op maat vormt. Inclusief bewaardoosje. Verplicht bij sparring — ook voor de kids.',
    images: [photo('mouthguard-1', 'Gebitsbeschermer (voorlopige afbeelding)')],
    price: 1295,
    discount: null,
    variantKind: 'maat',
    variants: sizes([
      ['Junior', 12],
      ['Senior', 18],
    ]),
    visible: true,
    badge: null,
    sortOrder: 16,
    ageDays: 180,
  },

  // ——— Accessoires ———
  {
    id: 'bandages',
    name: 'Bandages',
    category: 'accessoires',
    description:
      'Semi-elastische bandages met duimlus en klittenband. Ze beschermen je polsen en knokkels onder je handschoenen.\n\n2,5 m voor kids, 3,5 m voor jongeren en 4,5 m voor volwassenen.',
    images: [photo('handwraps-2', 'Handen worden ingewikkeld met rode bandages')],
    price: 995,
    discount: { memberPrice: 795, staffPrice: 695 },
    variantKind: 'maat',
    variants: sizes([
      ['2,5 m', 14],
      ['3,5 m', 10],
      ['4,5 m', 22],
    ]),
    visible: true,
    badge: null,
    sortOrder: 17,
    ageDays: 160,
  },
  {
    id: 'fight-bag-sporttas',
    name: 'Fight Bag Sporttas 45 L',
    category: 'accessoires',
    description:
      'Ruime sporttas met een apart schoenenvak en een geventileerd vak voor natte handschoenen. Waterafstotend en met een gewatteerde schouderband.',
    images: [photo('bag-1', 'Zwarte sporttas op een marmeren tafel')],
    price: 4495,
    discount: null,
    variantKind: 'geen',
    variants: oneSize(7),
    visible: true,
    badge: null,
    sortOrder: 18,
    ageDays: 80,
  },
  {
    id: 'drinkfles-750-ml',
    name: 'Drinkfles 750 ml',
    category: 'accessoires',
    description:
      'Dubbelwandige roestvrijstalen fles die je water urenlang koud houdt. Lekvrije dop — past in elke sporttas.',
    images: [photo('bottle-1', 'Matzwarte drinkfles op een rots bij het water')],
    price: 1495,
    discount: null,
    variantKind: 'geen',
    variants: oneSize(15),
    visible: true,
    badge: null,
    sortOrder: 19,
    ageDays: 30,
  },
  {
    id: 'speed-springtouw',
    name: 'Speed Springtouw',
    category: 'accessoires',
    description:
      'Snel springtouw met kogellagers en een verstelbare kabel. Ideaal voor je warming-up en om aan je conditie te werken.',
    images: [photo('jumprope-1', 'Oranje springtouw op een donkere achtergrond')],
    price: 1295,
    discount: null,
    variantKind: 'geen',
    variants: oneSize(2),
    visible: true,
    badge: null,
    sortOrder: 20,
    ageDays: 140,
  },

  // ——— Startersets ———
  {
    id: STARTER_SET_ID,
    name: 'Starterset Kickboksen',
    category: 'startersets',
    description:
      'Alles voor je eerste lessen in één pakket: bokshandschoenen, scheenbeschermers, bandages en een bitje. Kies je set-maat — in de maattabel zie je welke maat van elk onderdeel erin zit.\n\nVoordeliger dan alles apart.',
    images: [
      photo('gloves-red-1', 'Rode bokshandschoenen'),
      photo('shin-guards-1', 'Scheenbeschermers (voorlopige afbeelding)'),
      photo('handwraps-2', 'Opgerolde bandages'),
      photo('mouthguard-1', 'Bitje'),
    ],
    price: 8995,
    discount: null,
    variantKind: 'maat',
    variants: sizes([
      ['XS', 3],
      ['S', 5],
      ['M', 6],
      ['L', 5],
      ['XL', 3],
    ]),
    visible: true,
    badge: 'nieuw',
    sortOrder: 1,
    ageDays: 1,
  },
];

// Password for every demo account: "demo1234".
const USERS: Array<Omit<StoredUser, 'createdAt'> & { ageDays: number }> = [
  {
    id: 'user_demo_lid',
    name: 'Sofie Vermeulen',
    email: 'lid@demo.be',
    phone: '0470 12 34 56',
    childName: 'Lotte — kids kickboks woensdag',
    customerType: 'abonnee',
    passwordHash: 'pbkdf2-sha256$100000$eSJwWh2vbpxXR3MiyG6K3w==$20JLp0uNduYsMkddvIb/q6L4kBFXL6oY4bIJhfZr9zY=',
    ageDays: 64,
  },
  {
    id: 'user_demo_personeel',
    name: 'Kevin Claes',
    email: 'personeel@demo.be',
    phone: '0486 55 44 33',
    childName: '',
    customerType: 'personeel',
    passwordHash: 'pbkdf2-sha256$100000$YKuQb26gH+3G3T4fE/w1kw==$rtBwqmMqdWDN2PLE9l3sLi+Yx8wMPsD4GggmH+TsOuM=',
    ageDays: 210,
  },
  {
    id: 'user_demo_klant',
    name: 'Jonas De Smet',
    email: 'klant@demo.be',
    phone: '0499 87 65 43',
    childName: '',
    customerType: 'klant',
    passwordHash: 'pbkdf2-sha256$100000$ado+q2M0j32yBo11r2zK0w==$celIktzfAwvCtct5y7jxsTdKXBxgKabEmyyiAeuOfp8=',
    ageDays: 12,
  },
  {
    id: 'user_demo_amira',
    name: 'Amira El Idrissi',
    email: 'amira@demo.be',
    phone: '0472 33 22 11',
    childName: '',
    customerType: 'abonnee',
    passwordHash: 'pbkdf2-sha256$100000$iEQ2vSX9hMka1qM9YhlIgw==$N2cHLfVspz1h3WQqVz7A4EIkyzH5Ie83OOOsHRMQp08=',
    ageDays: 35,
  },
  {
    id: 'user_demo_thomas',
    name: 'Thomas Van den Broeck',
    email: 'thomas@demo.be',
    phone: '',
    childName: '',
    customerType: 'klant',
    passwordHash: 'pbkdf2-sha256$100000$6tQjHBy4irbL0/DZChuj5w==$rN2YfGQuANvj2mzp+1/fWXxjYE8OsTqZcY2tyn9WD3I=',
    ageDays: 20,
  },
  {
    id: 'user_demo_noah',
    name: 'Nathalie Peeters',
    email: 'nathalie@demo.be',
    phone: '0468 10 20 30',
    childName: 'Noah — juniors zaterdag',
    customerType: 'klant',
    passwordHash: 'pbkdf2-sha256$100000$llcQoKEe3aPuCYzbQWACNg==$PapXzpBjua6f6pN3SaTw8omxF0tllgJv62RRCpXQogE=',
    ageDays: 3,
  },
];

interface SeedOrder {
  number: number;
  userId: string;
  hoursAgo: number;
  status: OrderStatus;
  delivery: DeliveryMethod;
  address?: ShippingAddress;
  paymentMethod: PaymentMethod;
  note?: string;
  lines: Array<[productId: string, variantLabel: string | null, quantity: number]>;
  /** Extra status steps after "betaald", with hours after the order. */
  steps?: Array<[status: OrderStatus, hoursLater: number]>;
}

const ORDERS: SeedOrder[] = [
  {
    number: 1001,
    userId: 'user_demo_thomas',
    hoursAgo: 15 * 24,
    status: 'afgehaald',
    delivery: 'afhalen',
    paymentMethod: 'bancontact',
    lines: [
      ['fightwear-t-shirt', 'M', 1],
      ['bandages', '4,5 m', 2],
    ],
    steps: [
      ['klaar', 20],
      ['afgehaald', 70],
    ],
  },
  {
    number: 1002,
    userId: 'user_demo_amira',
    hoursAgo: 6 * 24,
    status: 'verzonden',
    delivery: 'verzending',
    address: { street: 'Kortrijksesteenweg 120', postalCode: '9000', city: 'Gent' },
    paymentMethod: 'wero',
    lines: [['velocity-muay-thai-handschoenen', '10 oz', 1]],
    steps: [['verzonden', 26]],
  },
  {
    number: 1003,
    userId: 'user_demo_lid',
    hoursAgo: 2 * 24,
    status: 'klaar',
    delivery: 'afhalen',
    paymentMethod: 'bancontact',
    note: 'Ik kom woensdag na de kidsles.',
    lines: [
      ['junior-bokshandschoenen', '8 oz', 1],
      ['kids-t-shirt-little-fighter', '128', 1],
    ],
    steps: [['klaar', 18]],
  },
  {
    number: 1004,
    userId: 'user_demo_noah',
    hoursAgo: 22,
    status: 'betaald',
    delivery: 'afhalen',
    paymentMethod: 'bancontact',
    lines: [
      ['trainingsshort', '152', 1],
      ['gebitsbeschermer', 'Junior', 1],
    ],
  },
  {
    number: 1005,
    userId: 'user_demo_klant',
    hoursAgo: 3,
    status: 'betaald',
    delivery: 'verzending',
    address: { street: 'Markt 7', postalCode: '9800', city: 'Deinze' },
    paymentMethod: 'wero',
    lines: [
      ['pro-sparring-bokshandschoenen', '14 oz', 1],
      ['fightwear-hoodie', 'L', 1],
    ],
  },
];

function buildOrder(seed: SeedOrder, products: Product[], users: StoredUser[], now: number): Order {
  const user = users.find((u) => u.id === seed.userId)!;
  const createdAt = now - seed.hoursAgo * 60 * 60 * 1000;
  const lines: OrderLine[] = seed.lines.map(([productId, variantLabel, quantity]) => {
    const product = products.find((p) => p.id === productId)!;
    const variant = product.variants.find((v) => v.label === variantLabel) ?? product.variants[0];
    const price = getPrice(product, user.customerType as CustomerType);
    return {
      productId,
      variantId: variant.id,
      name: product.name,
      variantLabel: product.variantKind === 'geen' ? null : variant.label,
      image: product.images[0] ?? null,
      quantity,
      unitPrice: price.price,
      normalUnitPrice: price.normalPrice,
      priceLabel: price.label,
    };
  });
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const shippingCost = seed.delivery === 'verzending' ? siteConfig.shipping.flatRate : 0;
  const total = subtotal + shippingCost;
  const at = (hoursLater: number) => new Date(createdAt + hoursLater * 60 * 60 * 1000).toISOString();
  const history = [{ status: 'betaald' as OrderStatus, at: at(0) }, ...(seed.steps ?? []).map(([status, h]) => ({ status, at: at(h) }))];

  return {
    id: `order_seed_${seed.number}`,
    number: `FG-${new Date(createdAt).getFullYear()}-${seed.number}`,
    paymentId: `tr_seed_${seed.number}`,
    status: seed.status,
    history,
    customer: {
      userId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      childName: user.childName,
      customerType: user.customerType,
    },
    lines,
    delivery: { method: seed.delivery, address: seed.address ?? null },
    paymentMethod: seed.paymentMethod,
    note: seed.note ?? '',
    subtotal,
    shippingCost,
    total,
    vatAmount: includedVat(total),
    createdAt: at(0),
    updatedAt: history[history.length - 1].at,
  };
}

export function createSeed(nowDate: Date) {
  const now = nowDate.getTime();
  const products: Product[] = PRODUCTS.map(({ ageDays, ...product }) => {
    const created = new Date(now - ageDays * DAY).toISOString();
    return { ...product, createdAt: created, updatedAt: created };
  });
  const users: StoredUser[] = USERS.map(({ ageDays, ...user }) => ({
    ...user,
    createdAt: new Date(now - ageDays * DAY).toISOString(),
  }));
  const orders = ORDERS.map((order) => buildOrder(order, products, users, now));
  return { products, users, orders, orderCounter: 1006 };
}

/** Ids of the seed products (these get pre-rendered product pages). */
export const SEED_PRODUCT_IDS: ReadonlySet<string> = new Set(PRODUCTS.map((p) => p.id));

let catalogCache: Product[] | null = null;

/**
 * Visible seed products, used to pre-render pages at build time so they show content
 * before the browser data is read. The live data replaces it right after loading.
 */
export function seedCatalog(): Product[] {
  if (!catalogCache) {
    catalogCache = createSeed(new Date(Date.UTC(2026, 0, 1)))
      .products.filter((p) => p.visible)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return catalogCache;
}

export function seedProduct(id: string): Product | null {
  return seedCatalog().find((p) => p.id === id) ?? null;
}

/** Shown on the login page so the shop owner can try an account quickly. */
export const DEMO_ACCOUNTS = [{ email: 'klant@demo.be', type: 'klant' as CustomerType }];
export const DEMO_PASSWORD = 'demo1234';
