export interface PricingPlan {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  price: string;
  period: string;
  featured?: boolean;
  features: string[];
  whatsappText: string;
}

export const PRICING_STORAGE_KEY = 'gcs_pricing_plans_v1';

export const DEFAULT_PLANS: PricingPlan[] = [
  {
    id: 'portfolio',
    index: '01',
    name: 'Portfolio Website',
    subtitle: 'Personal brand, creators & studios',
    price: '₹1,500',
    period: 'per month',
    features: [
      'Custom editorial layout & typography',
      'Project showcase & case study sections',
      'Mobile-responsive & fast loading',
      'WhatsApp & contact integration',
    ],
    whatsappText:
      'Hi! I am interested in the Portfolio Website plan (₹1,500/month). Please share more details.',
  },
  {
    id: 'business-informative',
    index: '02',
    name: 'Business Informative Website',
    subtitle: 'Companies, agencies & local businesses',
    price: '₹2,000',
    period: 'per month',
    features: [
      'Multi-section business & service pages',
      'Lead capture & WhatsApp inquiry flow',
      'SEO-ready structure & fast hosting',
      'Monthly updates & maintenance',
    ],
    whatsappText:
      'Hi! I am interested in the Business Informative Website plan (₹2,000/month). Please share more details.',
  },
  {
    id: 'ecommerce-basic',
    index: '03',
    name: 'E-commerce Basic / Standard',
    subtitle: 'Growing online stores & D2C brands',
    price: '₹2,500',
    period: 'per month',
    featured: true,
    features: [
      'Product catalog & category filtering',
      'Cart, checkout & WhatsApp order flow',
      'Mobile-first storefront design',
      'Inventory & basic store management',
    ],
    whatsappText:
      'Hi! I am interested in the E-commerce Basic / Standard Website plan (₹2,500/month). Please share more details.',
  },
  {
    id: 'ecommerce-advanced',
    index: '04',
    name: 'E-commerce Advanced Website',
    subtitle: 'High-volume brands & custom commerce',
    price: '₹4,500',
    period: 'per month',
    features: [
      'Full custom storefront & animations',
      'Payment gateway, shipping & order tracking',
      'Advanced filtering, search & analytics',
      'Priority support & ongoing optimization',
    ],
    whatsappText:
      'Hi! I am interested in the E-commerce Advanced Website plan (₹4,500/month). Please share more details.',
  },
];

export function loadPricingPlans(): PricingPlan[] {
  try {
    const saved = localStorage.getItem(PRICING_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_PLANS;
}
