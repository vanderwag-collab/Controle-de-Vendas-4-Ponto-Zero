
export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  birthday?: string;
  address?: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  quantity: number;
}

export interface SaleItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  productName: string;
}

export type PaymentMethod = 'PIX' | 'DINHEiro' | 'CRÉDITO' | 'DÉBITO' | 'PARCELADO';

export interface Sale {
  id: string;
  clientId: string;
  clientName: string;
  items: SaleItem[];
  total: number;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
}

export interface Installment {
  id: string;
  saleId: string;
  clientId: string;
  clientName: string;
  installmentNumber: number;
  totalInstallments: number;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: 'PENDENTE' | 'PAGO';
  paidDate?: string;
}

export interface DailyAction {
  id: number;
  note: string;
  date: string; // YYYY-MM-DD
}