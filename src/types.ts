export interface BillingComponent {
  id: string;
  name: string;
  actualPrice: number;
  discount: number;
  finalPrice: number;
}

export interface ProjectDetails {
  clientName: string;
  projectName: string;
  date: string;
  clientEmail?: string;
  customLogoUrl?: string;
  logoFileName?: string;
  logoPreset?: 'logo-jpge' | 'logo-jpeg' | 'logo-jpg' | 'nexora-helix-logo' | 'cyber-helix' | 'techfinix-matrix' | 'custom';
}

export interface BillingSummary {
  overallPrice: number;
  totalDiscount: number;
  finalPrice: number;
}
