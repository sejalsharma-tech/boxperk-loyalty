export type UserRole = 'CUSTOMER' | 'OWNER';
export type BatchStatus = 'ACTIVE' | 'VOID';
export type RedemptionStatus = 'PENDING' | 'FULFILLED' | 'REJECTED';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  points_balance: number;
  created_at: string;
}

export interface Batch {
  id: number;
  batch_code: string;
  product_name: string;
  sku: string;
  points_value: number;
  quantity: number;
  status: BatchStatus;
  redeemed_count: number;
  created_at: string;
}

export interface BatchCreatedResponse {
  batch: Batch;
  generated_codes: string[];
}

export interface ClaimResponse {
  message: string;
  product_name: string;
  batch_code: string;
  points_earned: number;
  new_balance: number;
}

export interface ClaimHistoryItem {
  id: number;
  code_hint: string;
  product_name: string;
  batch_code: string;
  points_earned: number;
  redeemed_at: string;
}

export interface Reward {
  id: number;
  title: string;
  description: string | null;
  points_cost: number;
  stock_quantity: number;
  is_active: boolean;
}

export interface Redemption {
  id: number;
  user_email: string;
  user_name: string;
  reward_title: string;
  points_spent: number;
  status: RedemptionStatus;
  created_at: string;
}

export interface OwnerAnalytics {
  total_codes_issued: number;
  total_codes_redeemed: number;
  total_codes_voided: number;
  redemption_rate_percent: number;
  total_points_circulating: number;
  pending_redemptions: number;
  fraud_alerts_24h: number;
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  ip_address: string;
  action: string;
  details: string | null;
  created_at: string;
}
