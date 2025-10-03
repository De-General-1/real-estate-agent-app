// Export all types from separate files
export * from './property';
export * from './user';
export * from './appointment';
export * from './license';
export * from './search';

// Property image type
export interface PropertyImage {
  id: string;
  propertyId: string;
  imageUrl: string;
  altText?: string;
  displayOrder: number;
  isPrimary: boolean;
  createdAt: Date;
}

// Add lodash debounce type
declare module 'lodash' {
  export function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait?: number,
    options?: {
      leading?: boolean;
      maxWait?: number;
      trailing?: boolean;
    }
  ): T & {
    cancel(): void;
    flush(): ReturnType<T>;
  };
}

// UI-specific types
export interface Testimonial {
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar: string;
}

