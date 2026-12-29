export interface ProjectItem {
  id: string;
  order: number;
  name: string;
  category: string;
  screenshot: string;
  url: string;
  featured: boolean;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'gcs-portfolio',
    order: 1,
    name: 'Alex Rivera Photography',
    category: 'Photography Portfolio',
    screenshot: '/screenshots/gcs-portfolio.png',
    url: 'https://portfolio.globalcloudshift.com',
    featured: true,
  },
  {
    id: 'gcs-business',
    order: 2,
    name: 'Apex Architecture',
    category: 'Architecture & Interiors',
    screenshot: '/screenshots/gcs-business.png',
    url: 'https://business.globalcloudshift.com',
    featured: false,
  },
  {
    id: 'gcs-ecommerce',
    order: 3,
    name: 'Oranzo Sneakers',
    category: 'E-commerce Store',
    screenshot: '/screenshots/gcs-ecommerce.png',
    url: 'https://ecom.globalcloudshift.com',
    featured: false,
  },
  {
    id: 'gcs-3d',
    order: 4,
    name: 'Halden One 3D',
    category: '3D Interactive Product',
    screenshot: '/screenshots/gcs-3d.png',
    url: 'https://3d.globalcloudshift.com',
    featured: true,
  },
];
