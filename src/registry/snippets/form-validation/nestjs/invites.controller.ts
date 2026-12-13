import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { InviteSchema, type Invite } from './invite-schema';
import { ZodValidationPipe } from './zod-validation.pipe';

@Controller('invites')
export class InvitesController {
  @Post()
  @HttpCode(201)
  create(@Body(new ZodValidationPipe(InviteSchema)) invite: Invite) {
    // invite.email is trimmed and lower-cased, invite.seats is a number.
    return { invited: invite.email, role: invite.role, seats: invite.seats };
  }
}
