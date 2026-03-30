export type WorkspaceRole = "owner" | "admin" | "support_agent";
export type MembershipStatus = "active" | "invited" | "disabled";
export type SourceType =
  | "article"
  | "upload"
  | "faq_import"
  | "url_import"
  | "internal_note";
export type SourceStatus = "draft" | "processing" | "ready" | "failed";
export type ArticleStatus = "draft" | "published" | "archived";
export type DocumentStatus = "uploaded" | "processing" | "indexed" | "failed";
export type ConversationStatus = "open" | "pending" | "resolved" | "escalated";
export type ConversationPriority = "low" | "medium" | "high" | "urgent";
export type ConversationChannel = "chat" | "email" | "web";
export type MessageSenderType = "customer" | "agent" | "ai" | "system";
export type SuggestionType = "reply" | "summary" | "answer";
export type SuggestionTone = "professional" | "friendly" | "concise" | "empathetic";
export type EscalationTriggerType = "low_confidence" | "manual" | "sla" | "policy";

export interface DashboardOverview {
  stats: {
    openTickets: number;
    resolutionRate: number;
    aiAssistRate: number;
    kbCoverage: number;
  };
  recentConversations: Array<{
    id: string;
    subject: string;
    customerName: string;
    status: ConversationStatus;
    updatedAt: string;
  }>;
  unresolvedTickets: Array<{
    id: string;
    subject: string;
    priority: ConversationPriority;
    assignedTo: string | null;
  }>;
  knowledgeHealth: {
    publishedArticles: number;
    staleSources: number;
    failedIngestions: number;
  };
  aiConfidence: {
    average: number;
    lowConfidenceCount: number;
  };
}

