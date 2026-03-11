import express, { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { successResponse, errorResponse } from '../utils/helpers';
import {
  createMessage,
  getAllMessages,
  getMessagesForRecipient,
  markMessageRead
} from '../utils/messagesStore';

const router = express.Router();

router.get('/admin', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const messages = await getAllMessages();
    res.json(successResponse(messages, 'Messages retrieved successfully'));
  } catch (error) {
    next(error);
  }
});

router.post('/admin', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, body, targetRole, recipientEmail } = req.body;

    if (!title || !body) {
      res.status(400).json(errorResponse('Title and body are required'));
      return;
    }

    const message = await createMessage({
      title,
      body,
      targetRole: targetRole || 'PARENT',
      recipientEmail: recipientEmail || null
    });

    res.status(201).json(successResponse(message, 'Message created successfully'));
  } catch (error) {
    next(error);
  }
});

router.get('/parent', authenticateToken, authorizeRoles(UserRole.PARENT), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const messages = await getMessagesForRecipient({
      email: req.user!.email,
      role: 'PARENT'
    });

    messages.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    res.json(successResponse(messages, 'Messages retrieved successfully'));
  } catch (error) {
    next(error);
  }
});

router.patch('/parent/:id/read', authenticateToken, authorizeRoles(UserRole.PARENT), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const updated = await markMessageRead(req.params.id, req.user!.email);

    if (!updated) {
      res.status(404).json(errorResponse('Message not found'));
      return;
    }

    res.json(successResponse(updated, 'Message marked as read'));
  } catch (error) {
    next(error);
  }
});

export default router;
