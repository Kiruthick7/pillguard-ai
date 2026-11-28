/**
 * Type definitions for PillGuard AI: Family Medicine Table Safety & Salt Duplication Trap
 */

export interface ScannedMedicine {
  sku_id: string;
  brand_name: string;
  active_salt: string;
  category: string;
  dosage_mg: number;
  branded_mrp: number;
  jan_aushadhi_price: number;
  jan_aushadhi_name: string;
  timing: string;
  with_food: boolean;
}

export interface DuplicationAlert {
  family: string;
  salt_name: string;
  medicines_involved: string[];
  total_combined_strength_mg: number;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  title: string;
  message: string;
  action: string;
}

export interface InteractionAlert {
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  title: string;
  description: string;
  action: string;
  medicines: string[];
}

export interface TimetableMedicine {
  sku_id: string;
  brand_name: string;
  active_salt: string;
  category: string;
  instructions: string;
  with_food: boolean;
  warning?: string | null;
  is_duplicate?: boolean;
  duplicate_with?: string[];
  duplicate_action?: string | null;
}

export interface TimetableSlot {
  title: string;
  subtitle: string;
  medicines: TimetableMedicine[];
}

export interface GenericComparison {
  brand_name: string;
  active_salt: string;
  branded_monthly_inr: number;
  jan_aushadhi_name: string;
  jan_aushadhi_monthly_inr: number;
  monthly_savings_inr: number;
  savings_pct: number;
}

export interface GenericArbitrage {
  branded_monthly_total_inr: number;
  jan_aushadhi_monthly_total_inr: number;
  total_monthly_savings_inr: number;
  savings_percentage: number;
  comparisons: GenericComparison[];
}

export interface SpatialBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface SpatialStrip {
  brand_name: string;
  active_salt: string;
  category: string;
  box_2d: SpatialBox;
  confidence: number;
  glare_detected: boolean;
  is_uncertain: boolean;
  status: 'safe' | 'hazard' | 'clash' | 'uncertain';
  hazard_reason?: string | null;
  clarification_prompt?: string | null;
}

export interface RagMetadata {
  grounding_source: string;
  citation_path: string;
  zero_hallucination_guaranteed: boolean;
}

export interface PillGuardAnalysisResponse {
  total_medicines_scanned: number;
  medicines: ScannedMedicine[];
  unmatched_queries: string[];
  duplication_alerts: DuplicationAlert[];
  interaction_alerts: InteractionAlert[];
  has_critical_alerts: boolean;
  timetable: {
    early_morning: TimetableSlot;
    morning_post_food: TimetableSlot;
    afternoon: TimetableSlot;
    night: TimetableSlot;
  };
  generic_arbitrage: GenericArbitrage;
  whatsapp_share_text: string;
  spatial_strips?: SpatialStrip[];
  rag_metadata?: RagMetadata;
  scanned_items?: Array<{
    brand_name: string;
    active_salt: string;
    strength: string;
    form: string;
    confidence: number;
  }>;
}

export interface PreloadedTray {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  medicines: string[];
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  age: number;
  avatar: string;
  conditions: string[];
  medicines: string[];
}

export interface DiscrepancyItem {
  type: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  title: string;
  description: string;
  action: string;
  modalities_involved: string[];
}

export interface MultimodalCrossCheckResponse {
  total_discrepancies: number;
  discrepancies: DiscrepancyItem[];
  is_safe_to_administer: boolean;
  modalities_checked: string[];
  summary: string;
}
