export const categories = ['Face', 'Body', 'Hair'] as const
export const intros = [
  'Find a cleanser, moisturizer, serum or sunscreen for your face.',
  'From your first rinse to your last layer of lotion.',
  'Wash away sweat and styling products on shower days.',
]
export type Question = [question: string, answer: string]
export type Product = {
  id: string
  name: string
  category: (typeof categories)[number]
  size: string
  price: number
  benefit: string
  forWhom: string
  use: string
  key: string
  ingredients: string
  faq: Question
  texture: number
  soldOut?: boolean
}
// Concept copy and sample prices only. Replace with signed-off catalog data before launch.
export const products: Product[] = [
  {
    id: 'face-wash',
    name: 'Face Wash',
    category: 'Face',
    size: '100 ml',
    price: 16,
    benefit: 'Washes away sweat, oil and daily buildup.',
    forWhom:
      'A rinse-off gel for normal to oily skin and sweaty training days.',
    use: 'Morning and evening, massage a small squeeze over damp skin. Rinse and pat dry.',
    key: 'Glycerin attracts moisture while mild cleansers lift oil.',
    ingredients:
      'Aqua, Cocamidopropyl Betaine, Decyl Glucoside, Glycerin, Xanthan Gum, Sodium Benzoate, Citric Acid.',
    faq: [
      'Does it go on dry skin?',
      'Wet your face first so the gel spreads evenly and rinses away easily.',
    ],
    texture: 0,
  },
  {
    id: 'face-cream',
    name: 'Face Cream',
    category: 'Face',
    size: '50 ml',
    price: 29,
    benefit: 'Adds lightweight moisture after cleansing.',
    forWhom: 'For normal to dry skin that feels tight after washing.',
    use: 'Smooth a pea-sized amount over your face and neck after cleansing, morning and evening.',
    key: 'Squalane softens the skin and glycerin helps hold moisture.',
    ingredients:
      'Aqua, Glycerin, Squalane, Cetearyl Alcohol, Glyceryl Stearate, Panthenol, Phenoxyethanol, Xanthan Gum.',
    faq: [
      'Can I layer it under sunscreen?',
      'Yes. Let the cream settle before applying your sunscreen as the last step.',
    ],
    texture: 1,
  },
  {
    id: 'sunscreen',
    name: 'Sunscreen SPF 50',
    category: 'Face',
    size: '50 ml',
    price: 24,
    benefit: 'Finishes your morning routine with SPF.',
    forWhom:
      'A daytime step for exposed skin. Check the final pack for protection and suitability details.',
    use: 'Apply generously to exposed skin after moisturizer. Follow the pack directions for amount, timing and reapplication.',
    key: 'Zinc oxide is the UV filter in this sample formula.',
    ingredients:
      'Aqua, Zinc Oxide, Caprylic/Capric Triglyceride, Glycerin, Cetearyl Alcohol, Polyhydroxystearic Acid, Glyceryl Stearate, Phenoxyethanol.',
    faq: [
      'Where does SPF fit in?',
      'Apply it last in the morning. Follow the label for reapplication, including after swimming or sweating.',
    ],
    texture: 2,
  },
  {
    id: 'serum',
    name: 'Face Serum',
    category: 'Face',
    size: '30 ml',
    price: 32,
    benefit: 'Adds a light layer of hydration before cream.',
    forWhom: 'For anyone who wants extra moisture in their evening routine.',
    use: 'In the evening, press two drops into clean skin before your face cream.',
    key: 'Sodium hyaluronate helps hold water at the skin’s surface.',
    ingredients:
      'Aqua, Glycerin, Propanediol, Panthenol, Sodium Hyaluronate, Phenoxyethanol, Citric Acid.',
    faq: [
      'Do I need this with the kit?',
      'Serum is optional. Start with the three essentials and add it if you want extra hydration.',
    ],
    texture: 0,
  },
  {
    id: 'body-wash',
    name: 'Body Wash',
    category: 'Body',
    size: '250 ml',
    price: 18,
    benefit: 'Lathers up to rinse away sweat and grime.',
    forWhom: 'For everyday showers and a quick post-workout wash.',
    use: 'Lather a coin-sized amount on wet skin in the shower, then rinse thoroughly.',
    key: 'Coco-glucoside helps loosen dirt so it rinses away.',
    ingredients:
      'Aqua, Coco-Glucoside, Cocamidopropyl Betaine, Glycerin, Sodium Chloride, Sodium Benzoate, Citric Acid.',
    faq: [
      'Should I use this with the bar?',
      'Choose either cleanser for your shower, then follow with Body Lotion.',
    ],
    texture: 3,
  },
  {
    id: 'body-lotion',
    name: 'Body Lotion',
    category: 'Body',
    size: '250 ml',
    price: 24,
    benefit: 'Softens dry skin after a shower.',
    forWhom: 'For arms, legs and other areas that feel dry or rough.',
    use: 'Smooth a few pumps over slightly damp skin after your daily shower.',
    key: 'Shea butter softens dry patches and helps seal in moisture.',
    ingredients:
      'Aqua, Glycerin, Butyrospermum Parkii Butter, Glyceryl Stearate, Cetearyl Alcohol, Phenoxyethanol.',
    faq: [
      'When should I use it?',
      'Pat off excess water and apply while your skin still feels slightly damp.',
    ],
    texture: 1,
  },
  {
    id: 'shampoo',
    name: 'Shampoo',
    category: 'Hair',
    size: '250 ml',
    price: 22,
    benefit: 'Cleans sweat and styling residue from hair.',
    forWhom: 'For hair that feels oily or weighed down between washes.',
    use: 'Massage a small squeeze into a wet scalp on wash days. Rinse thoroughly.',
    key: 'Coco-glucoside cleanses the scalp. Panthenol helps soften hair.',
    ingredients:
      'Aqua, Sodium Cocoyl Isethionate, Cocamidopropyl Betaine, Coco-Glucoside, Panthenol, Sodium Benzoate, Citric Acid.',
    faq: [
      'How often should I wash?',
      'Use it on wash days, adjusting the frequency to your hair and activity level.',
    ],
    texture: 3,
  },
  {
    id: 'soap',
    name: 'Soap Bar',
    category: 'Body',
    size: '100 g',
    price: 9,
    benefit: 'A compact bar for a quick body cleanse.',
    forWhom: 'For anyone who prefers a solid cleanser in the gym bag.',
    use: 'Work the wet bar into a lather with your hands at shower time. Wash and rinse.',
    key: 'Coconut-derived soap creates the lather. Glycerin attracts moisture.',
    ingredients:
      'Sodium Cocoate, Sodium Palmate, Aqua, Glycerin, Sodium Chloride, Sodium Citrate.',
    faq: [
      'How do I store the bar?',
      'Let it drain on a soap dish and dry completely before packing it away.',
    ],
    texture: 3,
    soldOut: true,
  },
]
export const essentials = products.slice(0, 3)
export const individualTotal = essentials.reduce((sum, p) => sum + p.price, 0)
export const kit = {
  id: 'starter-kit',
  name: 'Starter Kit',
  size: '3 full-size products',
  benefit: 'Face Wash, Face Cream and Sunscreen SPF 50.',
  price: 59,
  soldOut: false,
}
export type Item = Product | typeof kit
export const catalog: Item[] = [...products, kit]
export const price = (n: number) => '$' + n.toFixed(2)
export const photo = (p: Item) => '/images/' + p.id + '.webp'
export const url = (p: Item) => '/products/' + p.id
export const steps = ['Cleanse', 'Moisturize', 'Protect']
export const shippingText =
  'Standard delivery across the contiguous US takes 3–5 business days. Free on orders of $50 or more, otherwise $5. Return unopened products within 14 days of delivery.'
export const deliveryQuestions: Question[] = [
  ['What does shipping cost?', shippingText],
  [
    'How do I make a return?',
    'Contact us with your order number within 14 days. We’ll send instructions for returning sealed, unused products. Refunds take 5–7 business days after inspection.',
  ],
]
export const kitQuestions: Question[] = [
  [
    'What’s in the Starter Kit?',
    essentials.map((p) => p.name + ' (' + p.size + ')').join(', ') +
      '. All three are full size.',
  ],
  [
    'Do I use all three products at night?',
    'Use Face Wash and Face Cream in the evening. Save the sunscreen for the final step of your morning routine.',
  ],
  [
    'Can I buy a refill separately?',
    'Yes. You can shop each product individually from the Face collection.',
  ],
  ...deliveryQuestions,
]
export const questions: Question[] = [
  [
    'Where should I start?',
    'Start with Face Wash, Face Cream and Sunscreen. Our Starter Kit puts those three steps together in one box.',
  ],
  [
    'How do I place an order?',
    'Add a product or kit to your cart, review the total and choose Checkout. You can check out as a guest.',
  ],
  [
    'How can I pay?',
    'This storefront preview offers a simulated card payment or cash on delivery. No payments are taken and no orders ship.',
  ],
  ...deliveryQuestions,
]
