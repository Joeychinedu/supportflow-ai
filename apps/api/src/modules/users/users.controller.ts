import { Body, Controller, Get, Patch, Req, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { UpdateProfileDto } from "./dto/user.dto.js";
import { UsersService } from "./users.service.js";

@UseGuards(SessionAuthGuard)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  getProfile(@Req() req: { auth: { user: { id: string } } }) {
    return this.usersService.getProfile(req.auth.user.id);
  }

  @Patch("me")
  updateProfile(
    @Req() req: { auth: { user: { id: string } } },
    @Body() body: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(req.auth.user.id, body);
  }
}
