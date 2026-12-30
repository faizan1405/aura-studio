import data from '../content/articles.json';

export interface ArticleItem {
  id: string;
  order: number;
  title: string;
  category: string;
  readTime: string;
  date: string;
  image?: string;
  excerpt: string;
  content: string[];
}

export const ARTICLES = data as ArticleItem[];
