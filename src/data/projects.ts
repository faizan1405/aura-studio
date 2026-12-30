import data from '../content/projects.json';

export interface ProjectItem {
  id: string;
  order: number;
  name: string;
  category: string;
  screenshot: string;
  url: string;
  featured: boolean;
}

export const PROJECTS = data as ProjectItem[];
