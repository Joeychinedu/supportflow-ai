import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../modules/auth/auth.utils.js";

const prisma = new PrismaClient();

async function main() {
  const demoPasswordHash = hashPassword("password123");

  const owner = await prisma.user.upsert({
    where: { email: "sarah@supportflow.ai" },
    update: {},
    create: {
      email: "sarah@supportflow.ai",
      passwordHash: demoPasswordHash,
      firstName: "Sarah",
      lastName: "Morgan",
    },
  });

  const agentOne = await prisma.user.upsert({
    where: { email: "ada@supportflow.ai" },
    update: {},
    create: {
      email: "ada@supportflow.ai",
      passwordHash: demoPasswordHash,
      firstName: "Ada",
      lastName: "Thomas",
    },
  });

  const agentTwo = await prisma.user.upsert({
    where: { email: "kwame@supportflow.ai" },
    update: {},
    create: {
      email: "kwame@supportflow.ai",
      passwordHash: demoPasswordHash,
      firstName: "Kwame",
      lastName: "Mensah",
    },
  });

  let workspace = await prisma.workspace.findUnique({
    where: { slug: "acorn-commerce" },
    select: { id: true, slug: true },
  });

  if (workspace) {
    await prisma.workspace.delete({
      where: { id: workspace.id },
    });
  }

  workspace = await prisma.workspace.create({
    data: {
      name: "Acorn Commerce",
      slug: "acorn-commerce",
      brandColor: "#D96B2B",
      plan: "growth",
    },
    select: { id: true, slug: true },
  });

  await prisma.workspaceMember.createMany({
    data: [
      { workspaceId: workspace.id, userId: owner.id, role: "owner", status: "active" },
      { workspaceId: workspace.id, userId: agentOne.id, role: "admin", status: "active" },
      { workspaceId: workspace.id, userId: agentTwo.id, role: "support_agent", status: "active" },
    ],
  });

  const billingCategory = await prisma.knowledgeCategory.create({
    data: {
      workspaceId: workspace.id,
      name: "Billing",
      slug: "billing",
      description: "Payments, invoices, refunds, and plan changes",
    },
  });

  const integrationsCategory = await prisma.knowledgeCategory.create({
    data: {
      workspaceId: workspace.id,
      name: "Integrations",
      slug: "integrations",
      description: "Setup and troubleshooting for connected systems",
    },
  });

  const refundsSource = await prisma.knowledgeSource.create({
    data: {
      workspaceId: workspace.id,
      name: "Refund Policy",
      type: "article",
      status: "ready",
      createdById: owner.id,
    },
  });

  const shopifySource = await prisma.knowledgeSource.create({
    data: {
      workspaceId: workspace.id,
      name: "Shopify Integration Troubleshooting",
      type: "upload",
      status: "ready",
      createdById: owner.id,
    },
  });

  const releaseNotesSource = await prisma.knowledgeSource.create({
    data: {
      workspaceId: workspace.id,
      name: "Release Notes PDF",
      type: "upload",
      status: "processing",
      createdById: owner.id,
    },
  });

  const refundArticle = await prisma.knowledgeArticle.create({
    data: {
      workspaceId: workspace.id,
      sourceId: refundsSource.id,
      title: "Refund eligibility",
      slug: "refund-eligibility",
      summary: "When customers qualify for refunds and what exceptions apply.",
      content:
        "Refunds are supported within 14 days of billing when no material usage threshold has been exceeded. Annual contracts require manual approval from finance.",
      status: "published",
      categoryId: billingCategory.id,
      createdById: owner.id,
      updatedById: owner.id,
      publishedAt: new Date(),
    },
  });

  const shopifyArticle = await prisma.knowledgeArticle.create({
    data: {
      workspaceId: workspace.id,
      sourceId: shopifySource.id,
      title: "Shopify sync troubleshooting",
      slug: "shopify-sync-troubleshooting",
      summary: "Common fixes for storefront sync issues.",
      content:
        "If order sync stops after credentials change, reconnect the Shopify integration to refresh tokens and trigger a manual sync. Persistent failures should be escalated to engineering.",
      status: "published",
      categoryId: integrationsCategory.id,
      createdById: agentOne.id,
      updatedById: agentOne.id,
      publishedAt: new Date(),
    },
  });

  await prisma.knowledgeDocument.createMany({
    data: [
      {
        workspaceId: workspace.id,
        sourceId: shopifySource.id,
        fileName: "shopify-runbook.pdf",
        mimeType: "application/pdf",
        fileSize: 248120,
        storagePath: "seed/shopify-runbook.pdf",
        extractedText: "Reconnect Shopify integration to refresh storefront sync tokens.",
        status: "indexed",
      },
      {
        workspaceId: workspace.id,
        sourceId: releaseNotesSource.id,
        fileName: "release-notes-march.pdf",
        mimeType: "application/pdf",
        fileSize: 411882,
        storagePath: "seed/release-notes-march.pdf",
        extractedText: null,
        status: "processing",
      },
    ],
  });

  await prisma.knowledgeChunk.createMany({
    data: [
      {
        workspaceId: workspace.id,
        sourceId: refundsSource.id,
        articleId: refundArticle.id,
        content:
          "Refunds are supported within 14 days of billing when no material usage threshold has been exceeded.",
        tokenCount: 18,
      },
      {
        workspaceId: workspace.id,
        sourceId: shopifySource.id,
        articleId: shopifyArticle.id,
        content:
          "Rotating Shopify credentials invalidates the current refresh token. Reconnect the integration to recover order sync.",
        tokenCount: 17,
      },
    ],
  });

  await prisma.jobRun.createMany({
    data: [
      {
        workspaceId: workspace.id,
        sourceId: refundsSource.id,
        jobType: "knowledge_ingestion",
        status: "completed",
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 18 + 1000 * 90),
        metadataJson: {
          fileName: "refund-policy.md",
          chunkCount: 1,
        },
      },
      {
        workspaceId: workspace.id,
        sourceId: shopifySource.id,
        jobType: "knowledge_ingestion",
        status: "completed",
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 7),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 7 + 1000 * 65),
        metadataJson: {
          fileName: "shopify-runbook.pdf",
          chunkCount: 1,
        },
      },
      {
        workspaceId: workspace.id,
        sourceId: releaseNotesSource.id,
        jobType: "knowledge_ingestion",
        status: "processing",
        startedAt: new Date(Date.now() - 1000 * 60 * 14),
        metadataJson: {
          fileName: "release-notes-march.pdf",
        },
      },
    ],
  });

  const customerOne = await prisma.customer.create({
    data: {
      workspaceId: workspace.id,
      email: "taylor@northgate.io",
      name: "Taylor Reed",
      company: "Northgate",
    },
  });

  const customerTwo = await prisma.customer.create({
    data: {
      workspaceId: workspace.id,
      email: "mina@paperlane.co",
      name: "Mina Patel",
      company: "Paperlane",
    },
  });

  const conversationOne = await prisma.conversation.create({
    data: {
      workspaceId: workspace.id,
      subject: "Unable to sync Shopify orders",
      status: "open",
      priority: "high",
      channel: "chat",
      customerId: customerOne.id,
      assignedToId: agentOne.id,
    },
  });

  const conversationTwo = await prisma.conversation.create({
    data: {
      workspaceId: workspace.id,
      subject: "Need invoice copy for February",
      status: "pending",
      priority: "medium",
      channel: "email",
      customerId: customerTwo.id,
      assignedToId: agentTwo.id,
    },
  });

  await prisma.conversationMessage.createMany({
    data: [
      {
        conversationId: conversationOne.id,
        senderType: "customer",
        content: "Our order sync has been stuck since this morning and no new purchases are pulling through.",
      },
      {
        conversationId: conversationOne.id,
        senderType: "ai",
        content:
          "We found a likely token refresh issue with the Shopify connection. Please reconnect the integration and retry the sync.",
        confidenceScore: 0.87,
        sourceCitationsJson: ["Shopify sync troubleshooting", "Reconnect the integration"],
      },
      {
        conversationId: conversationTwo.id,
        senderType: "customer",
        content: "Can you resend our invoice copy for February billing?",
      },
    ],
  });

  await prisma.conversationNote.create({
    data: {
      conversationId: conversationOne.id,
      authorId: agentOne.id,
      content: "Customer is on Growth plan. Escalate if reconnecting Shopify does not resolve the sync issue.",
    },
  });

  await prisma.aiSuggestion.createMany({
    data: [
      {
        workspaceId: workspace.id,
        conversationId: conversationOne.id,
        type: "reply",
        tone: "professional",
        promptVersion: "v1",
        responseText:
          "Thanks for flagging this. It looks like your Shopify connection token needs to be refreshed. Please reconnect the integration and retry the sync.",
        confidenceScore: 0.84,
        createdById: agentOne.id,
      },
      {
        workspaceId: workspace.id,
        conversationId: conversationTwo.id,
        type: "reply",
        tone: "friendly",
        promptVersion: "v1",
        responseText: "Absolutely. I can resend the February invoice and confirm it here once delivered.",
        confidenceScore: 0.92,
        createdById: agentTwo.id,
      },
    ],
  });

  await prisma.apiKey.create({
    data: {
      workspaceId: workspace.id,
      label: "OpenAI Provider",
      lastFour: "4f7a",
    },
  });

  console.log("Seed completed for workspace:", workspace.slug);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
