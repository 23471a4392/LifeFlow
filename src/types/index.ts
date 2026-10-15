export type UserRole = "USER" | "ADMIN";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export type PriorityLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type ActionStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED";

export type DocumentCategory =
  | "IDENTIFICATION"
  | "INSURANCE"
  | "VEHICLE"
  | "FINANCIAL"
  | "EDUCATION"
  | "PROPERTY"
  | "OTHER";

export type DocumentStatus = "VALID" | "EXPIRING_SOON" | "EXPIRED";

export type BillingFrequency = "MONTHLY" | "YEARLY" | "QUARTERLY" | "WEEKLY";

export type PaymentStatus = "PENDING" | "PAID" | "OVERDUE";

export type MaintenanceRecurrence =
  | "NONE"
  | "DAILY"
  | "WEEKLY"
  | "MONTHLY"
  | "QUARTERLY"
  | "BIANNUALLY"
  | "YEARLY";

export type MaintenanceStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";

export type SituationKey =
  | "VEHICLE_ACCIDENT"
  | "HOME_EMERGENCY"
  | "TRAVEL_PROBLEM"
  | "FINANCIAL_ISSUE"
  | "DOCUMENT_EXPIRY"
  | "SECURITY_ISSUE"
  | "DELIVERY_DISPUTE"
  | "MAINTENANCE_EMERGENCY"
  | "PERSONAL_EMERGENCY";

export type SituationStatus = "ACTIVE" | "RESOLVED" | "ABANDONED";

export type NotificationType = "EMERGENCY" | "WARNING" | "INFO" | "SUCCESS";

export type ActivityAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "COMPLETE"
  | "START_SITUATION"
  | "RESOLVE_SITUATION";

export type ActivityModule =
  | "AUTH"
  | "VAULT"
  | "CONTACTS"
  | "DOCUMENTS"
  | "VEHICLES"
  | "HOME"
  | "FINANCE"
  | "MAINTENANCE"
  | "SITUATIONS"
  | "ACTIONS";

export interface TriageQuestion {
  id: string;
  question: string;
  type: "boolean" | "select" | "text";
  options?: { label: string; value: string }[];
  affectsPriority?: boolean;
}

export interface SituationDefinition {
  key: SituationKey;
  icon: string;
  title: string;
  description: string;
  category: "EMERGENCY" | "URGENT" | "ADMINISTRATIVE";
  defaultSeverity: PriorityLevel;
  questions: TriageQuestion[];
  requiredInformation: {
    type: "VEHICLE" | "INSURANCE_DOC" | "EMERGENCY_CONTACT" | "ID_DOC" | "HOME" | "FINANCE";
    label: string;
    description: string;
  }[];
  actionTemplates: {
    title: string;
    description: string;
    priority: PriorityLevel;
    dueMinutesFromNow?: number;
    linkRequirement?: "VEHICLE" | "INSURANCE_DOC" | "EMERGENCY_CONTACT" | "ID_DOC" | "HOME";
  }[];
}

export interface DetectedAsset {
  type: string;
  label: string;
  found: boolean;
  itemDetails?: {
    id: string;
    name: string;
    detail?: string;
    meta?: Record<string, any>;
  };
  recommendation?: string;
}

export interface DashboardSummary {
  pendingActionsCount: number;
  expiringDocsCount: number;
  upcomingRemindersCount: number;
  activeSituationsCount: number;
  criticalAlertsCount: number;
  monthlySubscriptionBurn: number;
  overduePaymentsCount: number;
}
