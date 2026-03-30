export const workspace = {
  name: "Acorn Commerce",
  slug: "acorn-commerce",
};

export const dashboardStats = [
  { label: "Open Tickets", value: "24", detail: "+6 since yesterday" },
  { label: "AI Assist Rate", value: "68%", detail: "Across live conversations" },
  { label: "KB Coverage", value: "81%", detail: "6 stale articles flagged" },
  { label: "Avg Confidence", value: "0.84", detail: "Escalate under 0.72" },
];

export const recentConversations = [
  {
    id: "conv_1",
    customer: "Taylor Reed",
    subject: "Unable to sync Shopify orders",
    status: "Open",
    priority: "High",
    updatedAt: "4 min ago",
  },
  {
    id: "conv_2",
    customer: "Mina Patel",
    subject: "Need invoice copy for February",
    status: "Pending",
    priority: "Medium",
    updatedAt: "18 min ago",
  },
  {
    id: "conv_3",
    customer: "Liam Hart",
    subject: "Webhook signature mismatch after deploy",
    status: "Escalated",
    priority: "Urgent",
    updatedAt: "27 min ago",
  },
];

export const knowledgeSources = [
  { name: "Help Center Export", type: "Upload", status: "Ready" },
  { name: "Refund Policy", type: "Article", status: "Ready" },
  { name: "Release Notes PDF", type: "Upload", status: "Processing" },
];

export const assistantSources = [
  "Shopify integration troubleshooting",
  "OAuth token refresh",
  "Re-authentication guide",
];

