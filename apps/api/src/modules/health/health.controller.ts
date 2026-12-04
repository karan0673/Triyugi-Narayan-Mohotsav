import { Controller, Get } from '@nestjs/common';
import { mongoose } from '@triyugi/db';
import { Public } from '../../common/decorators/public.decorator';

@Controller()
export class HealthController {
  /** Liveness: the process is up. Used by the load balancer. */
  @Public()
  @Get('health')
  health() {
    return { status: 'ok' };
  }

  /** Readiness: the database is reachable. */
  @Public()
  @Get('ready')
  ready() {
    const connected = mongoose.connection.readyState === 1;
    return { status: connected ? 'ready' : 'not_ready', database: connected ? 'up' : 'down' };
  }
}
