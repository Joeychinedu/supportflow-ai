import type {
  ApiKeysResponse,
  AiConfidenceResponse,
  AssistResponse,
  ArticleDetailResponse,
  BillingResponse,
  ConversationDetailResponse,
  ConversationsListResponse,
  DashboardOverviewResponse,
  EscalateResponse,
  IngestSourceResponse,
  KnowledgeSourcesResponse,
  SuggestReplyResponse,
  WorkspaceMembersResponse,
  WorkspaceResponse,
} from "./types";

export const mockDashboardOverview: DashboardOverviewResponse = {
  workspaceId: "acorn-commerce",
  stats: {
    openTickets: 24,
    resolutionRate: 92,
    aiAssistRate: 68,
    kbCoverage: 81,
  },
  recentConversations: [
    {
      id: "conv_1",
      subject: "Unable to sync Shopify orders",
      customerName: "Taylor Reed",
      status: "open",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "conv_2",
      subject: "Need invoice copy for February",
      customerName: "Mina Patel",
      status: "pending",
      updatedAt: new Date().toISOString(),
    },
  ],
  unresolvedTickets: [
    {
      id: "conv_3",
      subject: "Webhook signature mismatch",
      priority: "urgent",
      assignedTo: "Kwame Mensah",
    },
  ],
  knowledgeHealth: {
    publishedArticles: 42,
    staleSources: 3,
    failedIngestions: 1,
  },
  aiConfidence: {
    average: 0.84,
    lowConfidenceCount: 6,
  },
};

export const mockConversations: ConversationsListResponse = {
  workspaceId: "acorn-commerce",
  items: [
    {
      id: "conv_1",
      subject: "Unable to sync Shopify orders",
      customerName: "Taylor Reed",
      status: "open",
      priority: "high",
      assignedTo: "Ada Thomas",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "conv_2",
      subject: "Need invoice copy for February",
      customerName: "Mina Patel",
      status: "pending",
      priority: "medium",
      assignedTo: "Kwame Mensah",
      updatedAt: new Date().toISOString(),
    },
  ],
};

export const mockConversationDetail: ConversationDetailResponse = {
  workspaceId: "acorn-commerce",
  id: "conv_1",
  subject: "Unable to sync Shopify orders",
  status: "open",
  customer: {
    name: "Taylor Reed",
    email: "taylor@northgate.io",
    company: "Northgate",
  },
  aiSuggestions: [
    {
      id: "sugg_1",
      tone: "professional",
      responseText:
        "Thanks for flagging this. It looks like your Shopify connection token needs to be refreshed. Please reconnect the integration and retry the sync.",
      confidenceScore: 0.84,
      createdAt: new Date().toISOString(),
    },
  ],
  escalations: [],
  messages: [
    {
      id: "msg_1",
      senderType: "customer",
      content: "Our order sync has been stuck since this morning and no new purchases are pulling through.",
      createdAt: new Date().toISOString(),
    },
    {
      id: "msg_2",
      senderType: "ai",
      content:
        "We found a likely token refresh issue with the Shopify connection. Please reconnect the integration and retry the sync.",
      confidenceScore: 0.87,
      citations: ["Shopify integration troubleshooting", "Reconnect integration"],
      createdAt: new Date().toISOString(),
    },
  ],
  notes: [
    {
      id: "note_1",
      author: "Ada Thomas",
      content: "Escalate if reconnecting Shopify does not resolve the issue.",
    },
  ],
};

export const mockKnowledgeSources: KnowledgeSourcesResponse = {
  workspaceId: "acorn-commerce",
  items: [
    {
      id: "source_1",
      name: "Help Center Export",
      type: "upload",
      status: "ready",
      ingestionError: null,
      updatedAt: new Date().toISOString(),
      documentCount: 1,
      chunkCount: 4,
      documents: [
        {
          id: "doc_1",
          fileName: "help-center-export.txt",
          mimeType: "text/plain",
          fileSize: 8420,
          status: "indexed",
          updatedAt: new Date().toISOString(),
          hasExtractedText: true,
        },
      ],
      runs: [
        {
          id: "run_1",
          status: "completed",
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          errorMessage: null,
        },
      ],
    },
    {
      id: "source_2",
      name: "Refund Policy",
      type: "article",
      status: "ready",
      ingestionError: null,
      updatedAt: new Date().toISOString(),
      documentCount: 0,
      chunkCount: 2,
      documents: [],
      runs: [
        {
          id: "run_2",
          status: "completed",
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          errorMessage: null,
        },
      ],
    },
    {
      id: "source_3",
      name: "Release Notes PDF",
      type: "upload",
      status: "processing",
      ingestionError: null,
      updatedAt: new Date().toISOString(),
      documentCount: 1,
      chunkCount: 0,
      documents: [
        {
          id: "doc_3",
          fileName: "release-notes-march.pdf",
          mimeType: "application/pdf",
          fileSize: 411882,
          status: "processing",
          updatedAt: new Date().toISOString(),
          hasExtractedText: false,
        },
      ],
      runs: [
        {
          id: "run_3",
          status: "processing",
          startedAt: new Date().toISOString(),
          completedAt: null,
          errorMessage: null,
        },
      ],
    },
  ],
};

export const mockIngestSourceResponse: IngestSourceResponse = {
  workspaceId: "acorn-commerce",
  sourceId: "source_1",
  status: "ready",
  chunkCount: 4,
  documentId: "doc_1",
  runId: "run_1",
};

export const mockArticleDetail: ArticleDetailResponse = {
  workspaceId: "acorn-commerce",
  id: "article_refund_eligibility",
  title: "Refund eligibility",
  slug: "refund-eligibility",
  summary: "When customers qualify for refunds and what exceptions apply.",
  content:
    "Refunds are supported within 14 days of billing when no material usage threshold has been exceeded. Annual contracts require manual approval from finance. If usage is materially above plan threshold, escalate to billing operations for review.",
  status: "published",
  updatedAt: new Date().toISOString(),
  category: {
    id: "cat_billing",
    name: "Billing",
  },
  source: {
    id: "source_refund_policy",
    name: "Refund Policy",
    type: "article",
    status: "ready",
  },
};

export const mockWorkspace: WorkspaceResponse = {
  id: "ws_acorn",
  name: "Acorn Commerce",
  slug: "acorn-commerce",
  plan: "growth",
  brandColor: "#D96B2B",
  logoUrl: null,
};

export const mockWorkspaceMembers: WorkspaceMembersResponse = {
  workspaceId: "ws_acorn",
  members: [
    {
      id: "member_owner",
      role: "owner",
      status: "active",
      createdAt: new Date().toISOString(),
      user: {
        id: "user_sarah",
        firstName: "Sarah",
        lastName: "Morgan",
        email: "sarah@supportflow.ai",
      },
    },
    {
      id: "member_admin",
      role: "admin",
      status: "active",
      createdAt: new Date().toISOString(),
      user: {
        id: "user_ada",
        firstName: "Ada",
        lastName: "Thomas",
        email: "ada@supportflow.ai",
      },
    },
    {
      id: "member_agent",
      role: "support_agent",
      status: "active",
      createdAt: new Date().toISOString(),
      user: {
        id: "user_kwame",
        firstName: "Kwame",
        lastName: "Mensah",
        email: "kwame@supportflow.ai",
      },
    },
  ],
};

export const mockApiKeys: ApiKeysResponse = {
  workspaceId: "ws_acorn",
  items: [
    {
      id: "api_key_1",
      label: "OpenAI Provider",
      lastFour: "4f7a",
      createdAt: new Date().toISOString(),
    },
  ],
};

export const mockAiConfidence: AiConfidenceResponse = {
  workspaceId: "acorn-commerce",
  average: 0.84,
  lowConfidenceCount: 6,
  trend: [
    { label: "Mon", value: 0.79 },
    { label: "Tue", value: 0.81 },
    { label: "Wed", value: 0.86 },
    { label: "Thu", value: 0.85 },
    { label: "Fri", value: 0.84 },
  ],
};

export const mockBilling: BillingResponse = {
  workspaceId: "acorn-commerce",
  plan: "growth",
  status: "active",
  billingCycle: "monthly",
  amount: 149,
  seatsIncluded: 8,
  activeSeats: 3,
  overageRate: 18,
  usage: {
    messagesHandled: 128,
    aiSuggestions: 34,
  },
};

export const mockAssistResponse: AssistResponse = {
  workspaceId: "acorn-commerce",
  answer:
    "Rotating Shopify credentials invalidates the current refresh token. Reconnect the integration and then trigger a manual sync.",
  confidenceScore: 0.84,
  citations: [
    { title: "Shopify sync troubleshooting", section: "Reconnect the integration" },
    { title: "OAuth token refresh", section: "Refresh token invalidation" },
  ],
};

export const mockSuggestReplyResponse: SuggestReplyResponse = {
  workspaceId: "acorn-commerce",
  suggestionId: "sugg_mock",
  tone: "professional",
  suggestion:
    "Thanks for flagging this. We found that your Shopify connection likely needs to be refreshed. Please reconnect the integration in Settings and let us know if the sync still does not complete.",
  confidenceScore: 0.84,
};

export const mockEscalateResponse: EscalateResponse = {
  workspaceId: "acorn-commerce",
  escalationId: "esc_mock",
  escalated: true,
  reason: "Manual escalation requested",
};
