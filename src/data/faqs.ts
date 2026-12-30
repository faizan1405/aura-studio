import data from '../content/faqs.json';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS = data as FaqItem[];
