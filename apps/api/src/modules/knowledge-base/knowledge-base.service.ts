import { BadRequestException, Injectable } from "@nestjs/common";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import type { ArticleStatus, SourceStatus, SourceType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { CreateArticleDto, UpdateArticleDto } from "./dto/article.dto.js";
import type { CreateSourceDto, IngestSourceDto, UpdateSourceDto } from "./dto/source.dto.js";

function countApproxTokens(content: string) {
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).length * 1.25));
}

function chunkContent(content: string) {
  const normalized = content.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return [];
  }

  const chunks: string[] = [];
  const sentences = normalized.split(/(?<=[.!?])\s+/);
  let current = "";

  for (const sentence of sentences) {
    if ((`${current} ${sentence}`).trim().length > 320 && current.trim().length > 0) {
      chunks.push(current.trim());
      current = sentence;
      continue;
    }

    current = `${current} ${sentence}`.trim();
  }

  if (current.trim().length > 0) {
    chunks.push(current.trim());
  }

  return chunks.slice(0, 8);
}

function normalizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-");
}

function detectUploadKind(file: { mimetype: string; originalname?: string }) {
  const extension = extname(file.originalname ?? "").toLowerCase();
  const supportedTypes = new Set([
    "text/plain",
    "text/markdown",
    "text/html",
    "text/csv",
    "text/xml",
    "application/json",
    "application/xml",
  ]);

  if (supportedTypes.has(file.mimetype) || file.mimetype.startsWith("text/")) {
    return "text";
  }

  if (file.mimetype === "application/pdf" || extension === ".pdf") {
    return "pdf";
  }

  if (
    file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    extension === ".docx"
  ) {
    return "docx";
  }

  return null;
}

async function extractTextFromUpload(file: { mimetype: string; originalname?: string; buffer: Buffer }) {
  const uploadKind = detectUploadKind(file);

  if (uploadKind === "text") {
    return {
      extractedText: file.buffer.toString("utf8").trim(),
      parser: "plain_text",
      error: null,
    };
  }

  if (uploadKind === "pdf") {
    const parser = new PDFParse({ data: file.buffer });

    try {
      const result = await parser.getText();
      return {
        extractedText: result.text.trim(),
        parser: "pdf_parse",
        error: null,
      };
    } catch {
      return {
        extractedText: null,
        parser: "pdf_parse",
        error: "PDF parsing failed. The file was stored, but its text could not be extracted.",
      };
    } finally {
      await parser.destroy().catch(() => undefined);
    }
  }

  if (uploadKind === "docx") {
    try {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      return {
        extractedText: result.value.trim(),
        parser: "mammoth_docx",
        error: null,
      };
    } catch {
      return {
        extractedText: null,
        parser: "mammoth_docx",
        error: "DOCX parsing failed. The file was stored, but its text could not be extracted.",
      };
    }
  }

  return {
    extractedText: null,
    parser: "unsupported",
    error: "Unsupported file type. PDF, DOCX, and text-based formats are currently supported.",
  };
}

@Injectable()
export class KnowledgeBaseService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveWorkspace(workspaceId: string) {
    return this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true, slug: true },
    });
  }

  private async resolvePrimaryMember(workspaceId: string) {
    return this.prisma.workspaceMember.findFirstOrThrow({
      where: { workspaceId },
      orderBy: { createdAt: "asc" },
    });
  }

  private async persistUpload(workspaceSlug: string, sourceId: string, fileName: string, buffer: Buffer) {
    const directory = join(process.cwd(), "uploads", workspaceSlug, sourceId);
    await mkdir(directory, { recursive: true });
    const filePath = join(directory, fileName);
    await writeFile(filePath, buffer);
    return filePath;
  }

  private async extractTextFromStoredDocument(document: {
    storagePath: string;
    mimeType: string;
    fileName: string;
  }) {
    const buffer = await readFile(document.storagePath);
    return extractTextFromUpload({
      originalname: document.fileName,
      mimetype: document.mimeType,
      buffer,
    });
  }

  async listArticles(workspaceId: string) {
    const workspace = await this.resolveWorkspace(workspaceId);

    return {
      workspaceId: workspace.id,
      items: await this.prisma.knowledgeArticle
        .findMany({
          where: { workspaceId: workspace.id },
          orderBy: { updatedAt: "desc" },
          include: {
            category: { select: { name: true } },
          },
        })
        .then((items) =>
          items.map((item) => ({
            id: item.id,
            title: item.title,
            status: item.status,
            category: item.category?.name ?? null,
            updatedAt: item.updatedAt.toISOString(),
          })),
        ),
    };
  }

  async createArticle(workspaceId: string, body: CreateArticleDto) {
    const workspace = await this.resolveWorkspace(workspaceId);
    const member = await this.resolvePrimaryMember(workspace.id);

    return this.prisma.knowledgeArticle.create({
      data: {
        workspaceId: workspace.id,
        title: body.title,
        slug: body.slug?.trim() || `article-${Date.now()}`,
        summary: body.summary ?? null,
        content: body.content,
        status: (body.status as ArticleStatus | undefined) ?? "draft",
        createdById: member.userId,
        updatedById: member.userId,
      },
    });
  }

  async getArticle(workspaceId: string, articleId: string) {
    const workspace = await this.resolveWorkspace(workspaceId);

    const article = await this.prisma.knowledgeArticle.findFirstOrThrow({
      where: {
        id: articleId,
        workspaceId: workspace.id,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        source: {
          select: {
            id: true,
            name: true,
            type: true,
            status: true,
          },
        },
      },
    });

    return {
      workspaceId: workspace.id,
      id: article.id,
      title: article.title,
      slug: article.slug,
      summary: article.summary,
      content: article.content,
      status: article.status,
      updatedAt: article.updatedAt.toISOString(),
      category: article.category,
      source: article.source,
    };
  }

  async updateArticle(workspaceId: string, articleId: string, body: UpdateArticleDto) {
    const workspace = await this.resolveWorkspace(workspaceId);
    const member = await this.resolvePrimaryMember(workspace.id);

    const article = await this.prisma.knowledgeArticle.findFirstOrThrow({
      where: {
        id: articleId,
        workspaceId: workspace.id,
      },
      select: { id: true },
    });

    return this.prisma.knowledgeArticle.update({
      where: { id: article.id },
      data: {
        title: body.title,
        summary: body.summary,
        content: body.content,
        status: body.status as ArticleStatus | undefined,
        updatedById: member.userId,
      },
    });
  }

  async listSources(workspaceId: string) {
    const workspace = await this.resolveWorkspace(workspaceId);

    return {
      workspaceId: workspace.id,
      items: await this.prisma.knowledgeSource
        .findMany({
          where: { workspaceId: workspace.id },
          orderBy: { updatedAt: "desc" },
          include: {
            documents: {
              orderBy: { updatedAt: "desc" },
              select: {
                id: true,
                fileName: true,
                mimeType: true,
                fileSize: true,
                status: true,
                updatedAt: true,
                extractedText: true,
              },
            },
            jobRuns: {
              orderBy: { startedAt: "desc" },
              take: 3,
              select: {
                id: true,
                status: true,
                startedAt: true,
                completedAt: true,
                errorMessage: true,
              },
            },
            _count: {
              select: {
                documents: true,
                chunks: true,
              },
            },
          },
        })
        .then((items) =>
          items.map((item) => ({
            id: item.id,
            name: item.name,
            type: item.type,
            status: item.status,
            ingestionError: item.ingestionError,
            updatedAt: item.updatedAt.toISOString(),
            documentCount: item._count.documents,
            chunkCount: item._count.chunks,
            documents: item.documents.map((document) => ({
              id: document.id,
              fileName: document.fileName,
              mimeType: document.mimeType,
              fileSize: document.fileSize,
              status: document.status,
              updatedAt: document.updatedAt.toISOString(),
              hasExtractedText: Boolean(document.extractedText?.trim()),
            })),
            runs: item.jobRuns.map((run) => ({
              id: run.id,
              status: run.status,
              startedAt: run.startedAt.toISOString(),
              completedAt: run.completedAt?.toISOString() ?? null,
              errorMessage: run.errorMessage,
            })),
          })),
        ),
    };
  }

  async createSource(workspaceId: string, body: CreateSourceDto) {
    const workspace = await this.resolveWorkspace(workspaceId);
    const member = await this.resolvePrimaryMember(workspace.id);

    return this.prisma.$transaction(async (tx) => {
      const source = await tx.knowledgeSource.create({
        data: {
          workspaceId: workspace.id,
          name: body.name,
          type: body.type as SourceType,
          status: (body.status as SourceStatus | undefined) ?? (body.content ? "processing" : "draft"),
          createdById: member.userId,
        },
      });

      if (body.fileName || body.content) {
        await tx.knowledgeDocument.create({
          data: {
            workspaceId: workspace.id,
            sourceId: source.id,
            fileName: body.fileName ?? `${body.name.toLowerCase().replace(/\s+/g, "-")}.txt`,
            mimeType: body.mimeType ?? "text/plain",
            fileSize: body.fileSize ?? body.content?.length ?? 0,
            storagePath: `workspace/${workspace.slug}/sources/${source.id}`,
            extractedText: body.content?.trim() || null,
            status: body.content?.trim() ? "uploaded" : "processing",
          },
        });
      }

      await tx.auditLog.create({
        data: {
          workspaceId: workspace.id,
          actorUserId: member.userId,
          action: "knowledge.source.created",
          entityType: "knowledge_source",
          entityId: source.id,
          metadataJson: {
            type: source.type,
            seededContent: Boolean(body.content?.trim()),
          },
        },
      });

      return source;
    });
  }

  async uploadSource(
    workspaceId: string,
    file: { originalname: string; mimetype: string; size: number; buffer: Buffer } | undefined,
    body: CreateSourceDto,
  ) {
    if (!file) {
      throw new BadRequestException("A file upload is required.");
    }

    const workspace = await this.resolveWorkspace(workspaceId);
    const member = await this.resolvePrimaryMember(workspace.id);
    const fileName = normalizeFileName(file.originalname || `${body.name || "upload"}.txt`);
    const extraction = await extractTextFromUpload({ ...file, originalname: fileName });
    const extractedText = extraction.extractedText?.trim() || null;
    const extractionError = extraction.error;
    const requiresParser = !extractedText;

    const result = await this.prisma.$transaction(async (tx) => {
      const source = await tx.knowledgeSource.create({
        data: {
          workspaceId: workspace.id,
          name: body.name,
          type: (body.type as SourceType | undefined) ?? "upload",
          status: requiresParser ? "failed" : "ready",
          createdById: member.userId,
          ingestionError: requiresParser ? extractionError : null,
        },
      });

      const storagePath = await this.persistUpload(workspace.slug, source.id, fileName, file.buffer);

      const document = await tx.knowledgeDocument.create({
        data: {
          workspaceId: workspace.id,
          sourceId: source.id,
          fileName,
          mimeType: file.mimetype || "application/octet-stream",
          fileSize: file.size,
          storagePath,
          extractedText,
          status: requiresParser ? "failed" : "indexed",
        },
      });

      const run = await tx.jobRun.create({
        data: {
          workspaceId: workspace.id,
          sourceId: source.id,
          jobType: "knowledge_ingestion_upload",
          status: requiresParser ? "failed" : "completed",
          completedAt: new Date(),
          errorMessage: requiresParser ? extractionError : null,
          metadataJson: {
            fileName,
            mimeType: file.mimetype,
            upload: true,
            parser: extraction.parser,
          },
        },
      });

      if (extractedText) {
        const chunks = chunkContent(extractedText);

        if (chunks.length > 0) {
          await tx.knowledgeChunk.createMany({
            data: chunks.map((chunk, index) => ({
              workspaceId: workspace.id,
              sourceId: source.id,
              documentId: document.id,
              content: chunk,
              tokenCount: countApproxTokens(chunk),
              metadataJson: {
                sequence: index + 1,
                strategy: "upload_text_v1",
              },
            })),
          });
        }

        await tx.jobRun.update({
          where: { id: run.id },
          data: {
            metadataJson: {
              fileName,
              mimeType: file.mimetype,
              upload: true,
              parser: extraction.parser,
              chunkCount: chunks.length,
            },
          },
        });
      }

      await tx.auditLog.create({
        data: {
          workspaceId: workspace.id,
          actorUserId: member.userId,
          action: "knowledge.source.uploaded",
          entityType: "knowledge_source",
          entityId: source.id,
          metadataJson: {
            fileName,
            mimeType: file.mimetype,
            extracted: Boolean(extractedText),
            parser: extraction.parser,
          },
        },
      });

      return source;
    });

    return result;
  }

  async updateSource(workspaceId: string, sourceId: string, body: UpdateSourceDto) {
    const workspace = await this.resolveWorkspace(workspaceId);

    const source = await this.prisma.knowledgeSource.findFirstOrThrow({
      where: {
        id: sourceId,
        workspaceId: workspace.id,
      },
      select: { id: true },
    });

    return this.prisma.knowledgeSource.update({
      where: { id: source.id },
      data: {
        name: body.name,
        status: body.status as SourceStatus | undefined,
        ingestionError: body.ingestionError,
      },
    });
  }

  async ingestSource(workspaceId: string, sourceId: string, body: IngestSourceDto) {
    const workspace = await this.resolveWorkspace(workspaceId);
    const member = await this.resolvePrimaryMember(workspace.id);

    const source = await this.prisma.knowledgeSource.findFirstOrThrow({
      where: {
        id: sourceId,
        workspaceId: workspace.id,
      },
      include: {
        documents: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    const existingDocument = source.documents[0] ?? null;
    const reparsedDocument =
      !body.content?.trim() && existingDocument && !existingDocument.extractedText?.trim()
        ? await this.extractTextFromStoredDocument({
            storagePath: existingDocument.storagePath,
            mimeType: existingDocument.mimeType,
            fileName: existingDocument.fileName,
          }).catch(() => ({
            extractedText: null,
            parser: "reingest_failed",
            error: "Stored file could not be parsed during re-ingestion.",
          }))
        : null;
    const content = body.content?.trim() || existingDocument?.extractedText?.trim() || reparsedDocument?.extractedText?.trim() || "";
    const fileName =
      body.fileName ??
      existingDocument?.fileName ??
      `${source.name.toLowerCase().replace(/\s+/g, "-")}.${source.type === "upload" ? "txt" : "md"}`;
    const mimeType = body.mimeType ?? existingDocument?.mimeType ?? "text/plain";
    const fileSize = body.fileSize ?? existingDocument?.fileSize ?? content.length;

    const jobRun = await this.prisma.jobRun.create({
      data: {
        workspaceId: workspace.id,
        sourceId: source.id,
        jobType: "knowledge_ingestion",
        status: "processing",
        metadataJson: {
          sourceType: source.type,
          fileName,
        },
      },
    });

    if (!content) {
      await this.prisma.$transaction([
        this.prisma.knowledgeSource.update({
          where: { id: source.id },
          data: {
            status: "failed",
            ingestionError: reparsedDocument?.error ?? "No source content was provided for ingestion.",
          },
        }),
        this.prisma.jobRun.update({
          where: { id: jobRun.id },
          data: {
            status: "failed",
            completedAt: new Date(),
            errorMessage: reparsedDocument?.error ?? "No source content was provided for ingestion.",
          },
        }),
        this.prisma.auditLog.create({
          data: {
            workspaceId: workspace.id,
            actorUserId: member.userId,
            action: "knowledge.source.ingestion_failed",
            entityType: "knowledge_source",
            entityId: source.id,
            metadataJson: {
              reason: "missing_content",
              parser: reparsedDocument?.parser ?? null,
            },
          },
        }),
      ]);

      throw new BadRequestException("Source content is required to run ingestion.");
    }

    const chunks = chunkContent(content);

    return this.prisma.$transaction(async (tx) => {
      const document =
        existingDocument
          ? await tx.knowledgeDocument.update({
              where: { id: existingDocument.id },
              data: {
                fileName,
                mimeType,
                fileSize,
                extractedText: content,
                status: "indexed",
              },
            })
          : await tx.knowledgeDocument.create({
              data: {
                workspaceId: workspace.id,
                sourceId: source.id,
                fileName,
                mimeType,
                fileSize,
                storagePath: `workspace/${workspace.slug}/sources/${source.id}`,
                extractedText: content,
                status: "indexed",
              },
            });

      await tx.knowledgeChunk.deleteMany({
        where: {
          workspaceId: workspace.id,
          sourceId: source.id,
          documentId: document.id,
        },
      });

      if (chunks.length > 0) {
        await tx.knowledgeChunk.createMany({
          data: chunks.map((chunk, index) => ({
            workspaceId: workspace.id,
            sourceId: source.id,
            documentId: document.id,
            content: chunk,
            tokenCount: countApproxTokens(chunk),
            metadataJson: {
              sequence: index + 1,
              strategy: "sentence_window_v1",
            },
          })),
        });
      }

      await tx.knowledgeSource.update({
        where: { id: source.id },
        data: {
          status: "ready",
          ingestionError: null,
        },
      });

      await tx.jobRun.update({
        where: { id: jobRun.id },
        data: {
          status: "completed",
          completedAt: new Date(),
          errorMessage: null,
          metadataJson: {
            sourceType: source.type,
            fileName,
            chunkCount: chunks.length,
            parser: reparsedDocument?.parser ?? (mimeType.startsWith("text/") ? "plain_text" : "stored_document"),
          },
        },
      });

      await tx.auditLog.create({
        data: {
          workspaceId: workspace.id,
          actorUserId: member.userId,
          action: "knowledge.source.ingested",
          entityType: "knowledge_source",
          entityId: source.id,
          metadataJson: {
            chunkCount: chunks.length,
            documentId: document.id,
          },
        },
      });

      return {
        workspaceId: workspace.id,
        sourceId: source.id,
        status: "ready",
        chunkCount: chunks.length,
        documentId: document.id,
        runId: jobRun.id,
      };
    });
  }

  async search(workspaceId: string) {
    const workspace = await this.resolveWorkspace(workspaceId);

    const results = await this.prisma.knowledgeChunk.findMany({
      where: {
        workspaceId: workspace.id,
        content: {
          contains: "refund",
          mode: "insensitive",
        },
      },
      take: 5,
      include: {
        article: { select: { title: true } },
      },
    });

    return {
      workspaceId: workspace.id,
      query: "refund",
      results: results.map((result, index) => ({
        id: result.id,
        title: result.article?.title ?? "Unlinked source",
        excerpt: `${result.content.slice(0, 140)}${result.content.length > 140 ? "..." : ""}`,
        score: Number((0.95 - index * 0.07).toFixed(2)),
      })),
    };
  }
}
