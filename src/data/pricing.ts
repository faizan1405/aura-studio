import data from '../content/pricing.json';

export interface PricingPlan {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  price: string;
  period: string;
  featured?: boolean;
  features: string[];
}

export const PLANS = data as PricingPlan[];
