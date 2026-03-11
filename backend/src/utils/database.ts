import { PrismaClient, Prisma } from '@prisma/client';
import { logger } from './logger';

// Global variable to prevent multiple instances in development
declare global {
  var __prisma: PrismaClient | undefined;
}

class DatabaseClient {
  private static instance: PrismaClient;

  public static getInstance(): PrismaClient {
    if (!DatabaseClient.instance) {
      if (process.env.NODE_ENV === 'development' && global.__prisma) {
        DatabaseClient.instance = global.__prisma;
      } else {
        DatabaseClient.instance = new PrismaClient({
          log: [
            {
              emit: 'event',
              level: 'query'
            },
            {
              emit: 'event', 
              level: 'error'
            },
            {
              emit: 'event',
              level: 'info'
            },
            {
              emit: 'event',
              level: 'warn'
            }
          ],
          errorFormat: 'colorless'
        });

        // Log database queries in development
        if (process.env.NODE_ENV === 'development') {
          (DatabaseClient.instance as any).$on('query', (e: Prisma.QueryEvent) => {
            logger.debug(`Query: ${e.query}`);
            logger.debug(`Duration: ${e.duration}ms`);
          });
        }

        // Log database errors
        (DatabaseClient.instance as any).$on('error', (e: Prisma.LogEvent) => {
          logger.error('Database Error:', e);
        });

        // Store instance globally in development
        if (process.env.NODE_ENV === 'development') {
          global.__prisma = DatabaseClient.instance;
        }
      }
    }

    return DatabaseClient.instance;
  }

  public static async connect(): Promise<void> {
    try {
      await DatabaseClient.getInstance().$connect();
      logger.info('✅ Database connected successfully');
    } catch (error) {
      logger.error('❌ Failed to connect to database:', error);
      process.exit(1);
    }
  }

  public static async disconnect(): Promise<void> {
    try {
      await DatabaseClient.getInstance().$disconnect();
      logger.info('✅ Database disconnected successfully');
    } catch (error) {
      logger.error('❌ Failed to disconnect from database:', error);
    }
  }

  public static async healthCheck(): Promise<boolean> {
    try {
      await DatabaseClient.getInstance().$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      logger.error('❌ Database health check failed:', error);
      return false;
    }
  }
}

export const prisma = DatabaseClient.getInstance();
export { DatabaseClient };