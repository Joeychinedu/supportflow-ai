export type DashboardOverviewResponse = {
  workspaceId: string;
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
    status: string;
    updatedAt: string;
  }>;
  unresolvedTickets: Array<{
    id: string;
    subject: string;
    priority: string;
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
};

export interface ConversationsListResponse {
  workspaceId: string;
  items: Array<{
    id: string;
    subject: string;
    customerName: string;
    status: string;
    priority: string;
    assignedTo: string | null;
    updatedAt: string;
  }>;
}

export interface ConversationDetailResponse {
  workspaceId: string;
  id: string;
  subject: string;
  status: string;
  customer: {
    name: string;
    email: string;
    company: string | null;
  };
  aiSuggestions: Array<{
    id: string;
    tone: string | null;
    responseText: string;
    confidenceScore: number;
    createdAt: string;
  }>;
  escalations: Array<{
    id: string;
    reason: string;
    triggerType: string;
    createdAt: string;
  }>;
  messages: Array<{
    id: string;
    senderType: string;
    content: string;
    confidenceScore?: number | null;
    citations?: string[];
    createdAt: string;
  }>;
  notes: Array<{
    id: string;
    author: string;
    content: string;
  }>;
}

export interface KnowledgeSourcesResponse {
  workspaceId: string;
  items: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    ingestionError?: string | null;
    updatedAt?: string;
    documentCount: number;
    chunkCount: number;
    documents: Array<{
      id: string;
      fileName: string;
      mimeType: string;
      fileSize: number;
      status: string;
      updatedAt: string;
      hasExtractedText: boolean;
    }>;
    runs: Array<{
      id: string;
      status: string;
      startedAt: string;
      completedAt: string | null;
      errorMessage: string | null;
    }>;
  }>;
}

export interface ArticleDetailResponse {
  workspaceId: string;
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  status: "draft" | "published" | "archived";
  updatedAt: string;
  category: {
    id: string;
    name: string;
  } | null;
  source: {
    id: string;
    name: string;
    type: string;
    status: string;
  } | null;
}

export interface WorkspaceResponse {
  id: string;
  name: string;
  slug: string;
  plan: string;
  brandColor: string | null;
  logoUrl: string | null;
}

export interface WorkspaceMembersResponse {
  workspaceId: string;
  members: Array<{
    id: string;
    role: "owner" | "admin" | "support_agent";
    status: "active" | "invited" | "disabled";
    createdAt: string;
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
  }>;
}

export interface InviteWorkspaceMemberResponse {
  member: {
    id: string;
    role: "owner" | "admin" | "support_agent";
    status: "active" | "invited" | "disabled";
    createdAt: string;
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  inviteUrl?: string;
  delivery: {
    delivered: boolean;
    mode: "smtp" | "preview";
    messageId?: string;
    previewFilePath?: string;
  };
}

export interface ApiKeysResponse {
  workspaceId: string;
  items: Array<{
    id: string;
    label: string;
    lastFour: string;
    createdAt: string;
  }>;
}

export interface AiConfidenceResponse {
  workspaceId: string;
  average: number;
  lowConfidenceCount: number;
  trend: Array<{
    label: string;
    value: number;
  }>;
}

export interface BillingResponse {
  workspaceId: string;
  plan: string;
  status: string;
  billingCycle: string;
  amount: number;
  seatsIncluded: number;
  activeSeats: number;
  overageRate: number;
  usage: {
    messagesHandled: number;
    aiSuggestions: number;
  };
}

export interface AssistResponse {
  workspaceId: string;
  answer: string;
  confidenceScore: number;
  citations: Array<{
    title: string;
    section: string;
  }>;
}

export interface SuggestReplyInput {
  conversationId: string;
  tone?: "professional" | "friendly" | "concise" | "empathetic";
}

export interface SuggestReplyResponse {
  workspaceId: string;
  suggestionId: string | null;
  tone: string;
  suggestion: string;
  confidenceScore: number;
}

export interface EscalateInput {
  conversationId: string;
  reason?: string;
}

export interface EscalateResponse {
  workspaceId: string;
  escalationId: string | null;
  escalated: boolean;
  reason: string;
}

export interface CreateArticleInput {
  title: string;
  slug?: string;
  summary?: string;
  content: string;
  status?: "draft" | "published" | "archived";
}

export interface CreateSourceInput {
  name: string;
  type: "article" | "upload" | "faq_import" | "url_import" | "internal_note";
  status?: "draft" | "processing" | "ready" | "failed";
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
  content?: string;
}

export interface UploadSourceInput {
  name: string;
  type?: "upload" | "faq_import" | "url_import" | "internal_note";
  file: File;
}

export interface UpdateSourceInput {
  name?: string;
  status?: "draft" | "processing" | "ready" | "failed";
  ingestionError?: string;
}

export interface IngestSourceInput {
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
  content?: string;
}

export interface IngestSourceResponse {
  workspaceId: string;
  sourceId: string;
  status: string;
  chunkCount: number;
  documentId: string;
  runId: string;
}

export interface UpdateArticleInput {
  title?: string;
  summary?: string;
  content?: string;
  status?: "draft" | "published" | "archived";
}

export interface UpdateWorkspaceInput {
  name?: string;
  brandColor?: string;
  logoUrl?: string;
}

export interface CreateApiKeyInput {
  label: string;
  key: string;
}

export interface UpdateWorkspaceMemberInput {
  role?: "owner" | "admin" | "support_agent";
  status?: "active" | "invited" | "disabled";
}

export interface InviteWorkspaceMemberInput {
  email: string;
  role: "owner" | "admin" | "support_agent";
}

export interface UpdateConversationInput {
  status?: "open" | "pending" | "resolved" | "escalated";
  priority?: "low" | "medium" | "high" | "urgent";
}

export interface AddConversationNoteInput {
  content: string;
}
