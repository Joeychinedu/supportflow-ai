import {
  mockApiKeys,
  mockAiConfidence,
  mockAssistResponse,
  mockArticleDetail,
  mockBilling,
  mockConversationDetail,
  mockConversations,
  mockDashboardOverview,
  mockEscalateResponse,
  mockIngestSourceResponse,
  mockKnowledgeSources,
  mockSuggestReplyResponse,
  mockWorkspace,
  mockWorkspaceMembers,
} from "./mock-fallback";
import type {
  AddConversationNoteInput,
  ApiKeysResponse,
  AiConfidenceResponse,
  AssistResponse,
  ArticleDetailResponse,
  BillingResponse,
  ConversationDetailResponse,
  ConversationsListResponse,
  CreateArticleInput,
  CreateApiKeyInput,
  CreateSourceInput,
  DashboardOverviewResponse,
  EscalateInput,
  EscalateResponse,
  IngestSourceInput,
  IngestSourceResponse,
  InviteWorkspaceMemberResponse,
  KnowledgeSourcesResponse,
  InviteWorkspaceMemberInput,
  SuggestReplyInput,
  SuggestReplyResponse,
  UploadSourceInput,
  UpdateWorkspaceInput,
  UpdateWorkspaceMemberInput,
  UpdateArticleInput,
  UpdateConversationInput,
  UpdateSourceInput,
  WorkspaceMembersResponse,
  WorkspaceResponse,
} from "./types";

const APP_BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const API_BASE_URL = `${APP_BASE_URL}/api/backend`;

async function fetchJson<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      ...init,
    });

    if (!response.ok) {
      return fallback;
    }

    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

async function mutateJson<T>(path: string, fallback: T, init: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });

    if (!response.ok) {
      return fallback;
    }

    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

async function mutateForm<T>(path: string, fallback: T, formData: FormData): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      return fallback;
    }

    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export async function getDashboardOverview(workspaceId: string): Promise<DashboardOverviewResponse> {
  return fetchJson(`/workspaces/${workspaceId}/dashboard/overview`, mockDashboardOverview);
}

export async function getConversations(workspaceId: string): Promise<ConversationsListResponse> {
  return fetchJson(`/workspaces/${workspaceId}/conversations`, mockConversations);
}

export async function getConversation(
  workspaceId: string,
  conversationId: string,
): Promise<ConversationDetailResponse> {
  return fetchJson(`/workspaces/${workspaceId}/conversations/${conversationId}`, mockConversationDetail);
}

export async function getKnowledgeSources(workspaceId: string): Promise<KnowledgeSourcesResponse> {
  return fetchJson(`/workspaces/${workspaceId}/knowledge/sources`, mockKnowledgeSources);
}

export async function getWorkspace(workspaceId: string): Promise<WorkspaceResponse> {
  return fetchJson(`/workspaces/${workspaceId}`, mockWorkspace);
}

export async function getWorkspaceMembers(workspaceId: string): Promise<WorkspaceMembersResponse> {
  return fetchJson(`/workspaces/${workspaceId}/members`, mockWorkspaceMembers);
}

export async function getApiKeys(workspaceId: string): Promise<ApiKeysResponse> {
  return fetchJson(`/workspaces/${workspaceId}/settings/api-keys`, mockApiKeys);
}

export async function getAiConfidence(workspaceId: string): Promise<AiConfidenceResponse> {
  return fetchJson(`/workspaces/${workspaceId}/dashboard/ai-confidence`, mockAiConfidence);
}

export async function getBilling(workspaceId: string): Promise<BillingResponse> {
  return fetchJson(`/workspaces/${workspaceId}/settings/billing`, mockBilling);
}

export async function getArticle(
  workspaceId: string,
  articleId: string,
): Promise<ArticleDetailResponse> {
  return fetchJson(`/workspaces/${workspaceId}/knowledge/articles/${articleId}`, mockArticleDetail);
}

export async function getAiAssist(workspaceId: string): Promise<AssistResponse> {
  return fetchJson(`/workspaces/${workspaceId}/ai/assist`, mockAssistResponse, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: "Customer asks why Shopify sync stopped after rotating API credentials.",
    }),
  });
}

export async function suggestReply(
  workspaceId: string,
  input: SuggestReplyInput,
): Promise<SuggestReplyResponse> {
  return mutateJson(
    `/workspaces/${workspaceId}/ai/suggest-reply`,
    {
      ...mockSuggestReplyResponse,
      tone: input.tone ?? "professional",
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function escalateConversation(
  workspaceId: string,
  input: EscalateInput,
): Promise<EscalateResponse> {
  return mutateJson(
    `/workspaces/${workspaceId}/ai/escalate`,
    {
      ...mockEscalateResponse,
      reason: input.reason ?? "Manual escalation requested",
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function createArticle(workspaceId: string, input: CreateArticleInput) {
  return mutateJson(
    `/workspaces/${workspaceId}/knowledge/articles`,
    {
      id: "mock-article",
      workspaceId,
      ...input,
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function createSource(workspaceId: string, input: CreateSourceInput) {
  return mutateJson(
    `/workspaces/${workspaceId}/knowledge/sources`,
    {
      id: `mock-source-${Date.now()}`,
      ...input,
      status: input.status ?? "processing",
      ingestionError: null,
      updatedAt: new Date().toISOString(),
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function uploadSourceFile(workspaceId: string, input: UploadSourceInput) {
  const formData = new FormData();
  formData.set("name", input.name);
  formData.set("type", input.type ?? "upload");
  formData.set("file", input.file);

  return mutateForm(
    `/workspaces/${workspaceId}/knowledge/uploads`,
    {
      id: `mock-source-${Date.now()}`,
      name: input.name,
      type: input.type ?? "upload",
      status: "ready",
      ingestionError: null,
      updatedAt: new Date().toISOString(),
      documentCount: 1,
      chunkCount: 1,
      documents: [
        {
          id: `mock-doc-${Date.now()}`,
          fileName: input.file.name,
          mimeType: input.file.type || "application/octet-stream",
          fileSize: input.file.size,
          status: "indexed",
          updatedAt: new Date().toISOString(),
          hasExtractedText: input.file.type.startsWith("text/") || input.file.type === "application/json",
        },
      ],
      runs: [
        {
          id: `mock-run-${Date.now()}`,
          status: "completed",
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          errorMessage: null,
        },
      ],
    },
    formData,
  );
}

export async function updateSource(
  workspaceId: string,
  sourceId: string,
  input: UpdateSourceInput,
) {
  const fallbackSource =
    mockKnowledgeSources.items.find((source) => source.id === sourceId) ?? mockKnowledgeSources.items[0];

  return mutateJson(
    `/workspaces/${workspaceId}/knowledge/sources/${sourceId}`,
    {
      ...fallbackSource,
      ...input,
      updatedAt: new Date().toISOString(),
    },
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function ingestSource(
  workspaceId: string,
  sourceId: string,
  input: IngestSourceInput,
): Promise<IngestSourceResponse> {
  return mutateJson(
    `/workspaces/${workspaceId}/knowledge/sources/${sourceId}/ingest`,
    {
      ...mockIngestSourceResponse,
      workspaceId,
      sourceId,
      chunkCount: input.content ? Math.max(1, Math.ceil(input.content.length / 240)) : mockIngestSourceResponse.chunkCount,
      runId: `mock-run-${Date.now()}`,
      documentId: `mock-doc-${Date.now()}`,
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function updateArticle(
  workspaceId: string,
  articleId: string,
  input: UpdateArticleInput,
) {
  return mutateJson(
    `/workspaces/${workspaceId}/knowledge/articles/${articleId}`,
    {
      ...mockArticleDetail,
      id: articleId,
      workspaceId,
      ...input,
    },
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function updateWorkspace(workspaceId: string, input: UpdateWorkspaceInput) {
  return mutateJson(
    `/workspaces/${workspaceId}`,
    {
      ...mockWorkspace,
      ...input,
      id: mockWorkspace.id,
      slug: workspaceId,
    },
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function updateWorkspaceMember(
  workspaceId: string,
  memberId: string,
  input: UpdateWorkspaceMemberInput,
) {
  const fallbackMember =
    mockWorkspaceMembers.members.find((member) => member.id === memberId) ?? mockWorkspaceMembers.members[0];

  return mutateJson(
    `/workspaces/${workspaceId}/members/${memberId}`,
    {
      ...fallbackMember,
      ...input,
    },
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function inviteWorkspaceMember(
  workspaceId: string,
  input: InviteWorkspaceMemberInput,
): Promise<InviteWorkspaceMemberResponse> {
  return mutateJson(
    `/workspaces/${workspaceId}/members`,
    {
      member: {
        id: `member-invite-${Date.now()}`,
        role: input.role,
        status: "invited",
        createdAt: new Date().toISOString(),
        user: {
          id: `user-invite-${Date.now()}`,
          firstName: "Invited",
          lastName: "Pending",
          email: input.email,
        },
      },
      inviteUrl: `/reset-password/token-${Date.now()}`,
      delivery: {
        delivered: false,
        mode: "preview",
        previewFilePath: "/tmp/supportflow-email-preview.html",
      },
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function createApiKey(workspaceId: string, input: CreateApiKeyInput) {
  return mutateJson(
    `/workspaces/${workspaceId}/settings/api-keys`,
    {
      id: `mock-api-key-${Date.now()}`,
      label: input.label,
      lastFour: input.key.slice(-4),
      createdAt: new Date().toISOString(),
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function deleteApiKey(workspaceId: string, apiKeyId: string) {
  return mutateJson(
    `/workspaces/${workspaceId}/settings/api-keys/${apiKeyId}`,
    {
      workspaceId,
      deleted: true,
      apiKeyId,
    },
    {
      method: "DELETE",
    },
  );
}

export async function updateConversation(
  workspaceId: string,
  conversationId: string,
  input: UpdateConversationInput,
) {
  return mutateJson(
    `/workspaces/${workspaceId}/conversations/${conversationId}`,
    {
      id: conversationId,
      workspaceId,
      ...input,
    },
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function addConversationNote(
  workspaceId: string,
  conversationId: string,
  input: AddConversationNoteInput,
) {
  return mutateJson(
    `/workspaces/${workspaceId}/conversations/${conversationId}/notes`,
    {
      workspaceId,
      conversationId,
      note: {
        id: `mock-note-${Date.now()}`,
        content: input.content,
      },
    },
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}
