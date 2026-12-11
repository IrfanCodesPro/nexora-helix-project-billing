export interface BillingComponent {
  id: string;
  name: string;
  actualPrice: number;
  discount: number;
  finalPrice: number;
}

export type LogoPreset =
  | 'logo-jpge'
  | 'logo-jpeg'
  | 'logo-jpg'
  | 'nexora-helix-logo'
  | 'cyber-helix'
  | 'techfinix-matrix'
  | 'custom';

export interface ProjectDetails {
  clientName: string;
  projectName: string;
  date: string;
  clientEmail?: string;
  customLogoUrl?: string;
  logoFileName?: string;
  logoPreset?: LogoPreset;
}

export interface BillingSummary {
  overallPrice: number;
  totalDiscount: number;
  finalPrice: number;
}

export type BillingChannel = 'manual' | 'pdf' | 'email' | 'whatsapp';
export type BillingStatus = 'saved' | 'sent' | 'paid';

export interface BillingHistoryRecord {
  _id: string;
  docId: string;
  clientName: string;
  projectName: string;
  date: string;
  clientEmail?: string;
  recipientEmail?: string;
  logoPreset?: LogoPreset;
  logoFileName?: string;
  customLogoUrl?: string;
  components: BillingComponent[];
  summary: BillingSummary;
  themeMode: 'dark' | 'light';
  channel: BillingChannel;
  status: BillingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingHistoryPayload {
  docId?: string;
  clientName: string;
  projectName: string;
  date: string;
  clientEmail?: string;
  recipientEmail?: string;
  logoPreset?: LogoPreset;
  logoFileName?: string;
  customLogoUrl?: string;
  components: BillingComponent[];
  themeMode?: 'dark' | 'light';
  channel?: BillingChannel;
  status?: BillingStatus;
  notes?: string;
}
