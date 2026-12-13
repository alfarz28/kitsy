import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { Public, RequirePermissions } from './permissions.decorator';

@Controller('projects')
@RequirePermissions(['read', 'projects']) // class-level: merged with each handler's list
export class ProjectsController {
  @Get()
  list() {
    return [];
  }

  @Post()
  @RequirePermissions(['create', 'projects'])
  create() {
    return { id: 'new' };
  }

  @Delete(':id')
  @RequirePermissions(['delete', 'projects'])
  remove(@Param('id') id: string) {
    return { id, deleted: true };
  }

  @Get('health')
  @Public()
  health() {
    return { ok: true };
  }
}
