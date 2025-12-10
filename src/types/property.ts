export type PropertyType = 'casa' | 'apartamento' | 'terreno' | 'comercial';
export type TransactionType = 'venda' | 'aluguel' | 'venda_aluguel';

export interface Property {
  id: string;
  title: string;
  description: string | null;
  property_type: PropertyType;
  transaction_type: TransactionType;
  price: number;
  rent_price: number | null;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  bedrooms: number;
  bathrooms: number;
  parking_spots: number;
  area_sqm: number | null;
  images: string[];
  featured: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  property_id: string | null;
  created_at: string;
}

export const propertyTypeLabels: Record<PropertyType, string> = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  terreno: 'Terreno',
  comercial: 'Comercial',
};

export const transactionTypeLabels: Record<TransactionType, string> = {
  venda: 'Venda',
  aluguel: 'Aluguel',
  venda_aluguel: 'Venda ou Aluguel',
};
