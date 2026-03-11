import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

import Server from './app';
import { logger } from './utils/logger';

/**
 * Main entry point for the Fourier School Management System Backend
 */
async function main(): Promise<void> {
  try {
    logger.info('🚀 Starting Fourier School Management System Backend...');
    
    // Create and start server instance
    const server = new Server();
    await server.start();
    
  } catch (error) {
    logger.error('❌ Failed to start application:', error);
    process.exit(1);
  }
}

// Start the application
main().catch((error) => {
  logger.error('❌ Unhandled error in main:', error);
  process.exit(1);
});