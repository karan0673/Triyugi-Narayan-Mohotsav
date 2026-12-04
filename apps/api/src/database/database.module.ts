import { Global, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connectDb, disconnectDb, mongoose } from '@triyugi/db';

export const DB_CONNECTION = 'DB_CONNECTION';

/**
 * Connects the shared mongoose instance (the one @triyugi/db models use) before the app starts.
 * We do not use @nestjs/mongoose, because it opens a separate connection that those models cannot see.
 */
@Global()
@Module({
  providers: [
    {
      provide: DB_CONNECTION,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        await connectDb(config.getOrThrow<string>('MONGODB_URI'));
        return mongoose.connection;
      },
    },
  ],
  exports: [DB_CONNECTION],
})
export class DatabaseModule implements OnApplicationShutdown {
  async onApplicationShutdown() {
    await disconnectDb();
  }
}
