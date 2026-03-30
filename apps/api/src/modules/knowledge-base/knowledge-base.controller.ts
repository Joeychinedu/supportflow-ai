import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { WorkspaceGuard } from "../auth/workspace.guard.js";
import { CreateArticleDto, UpdateArticleDto } from "./dto/article.dto.js";
import { CreateSourceDto, IngestSourceDto, UpdateSourceDto } from "./dto/source.dto.js";
import { KnowledgeBaseService } from "./knowledge-base.service.js";

@UseGuards(SessionAuthGuard, WorkspaceGuard)
@Controller("workspaces/:workspaceId/knowledge")
export class KnowledgeBaseController {
  constructor(private readonly knowledgeBaseService: KnowledgeBaseService) {}

  @Get("articles")
  listArticles(@Param("workspaceId") workspaceId: string) {
    return this.knowledgeBaseService.listArticles(workspaceId);
  }

  @Post("articles")
  createArticle(@Param("workspaceId") workspaceId: string, @Body() body: CreateArticleDto) {
    return this.knowledgeBaseService.createArticle(workspaceId, body);
  }

  @Get("articles/:articleId")
  getArticle(@Param("workspaceId") workspaceId: string, @Param("articleId") articleId: string) {
    return this.knowledgeBaseService.getArticle(workspaceId, articleId);
  }

  @Patch("articles/:articleId")
  updateArticle(
    @Param("workspaceId") workspaceId: string,
    @Param("articleId") articleId: string,
    @Body() body: UpdateArticleDto,
  ) {
    return this.knowledgeBaseService.updateArticle(workspaceId, articleId, body);
  }

  @Get("sources")
  listSources(@Param("workspaceId") workspaceId: string) {
    return this.knowledgeBaseService.listSources(workspaceId);
  }

  @Post("sources")
  createSource(@Param("workspaceId") workspaceId: string, @Body() body: CreateSourceDto) {
    return this.knowledgeBaseService.createSource(workspaceId, body);
  }

  @Post("uploads")
  @UseInterceptors(FileInterceptor("file"))
  uploadSource(
    @Param("workspaceId") workspaceId: string,
    @UploadedFile() file: { originalname: string; mimetype: string; size: number; buffer: Buffer },
    @Body() body: CreateSourceDto,
  ) {
    return this.knowledgeBaseService.uploadSource(workspaceId, file, body);
  }

  @Post("sources/:sourceId/ingest")
  ingestSource(
    @Param("workspaceId") workspaceId: string,
    @Param("sourceId") sourceId: string,
    @Body() body: IngestSourceDto,
  ) {
    return this.knowledgeBaseService.ingestSource(workspaceId, sourceId, body);
  }

  @Patch("sources/:sourceId")
  updateSource(
    @Param("workspaceId") workspaceId: string,
    @Param("sourceId") sourceId: string,
    @Body() body: UpdateSourceDto,
  ) {
    return this.knowledgeBaseService.updateSource(workspaceId, sourceId, body);
  }

  @Get("search")
  search(@Param("workspaceId") workspaceId: string) {
    return this.knowledgeBaseService.search(workspaceId);
  }
}
