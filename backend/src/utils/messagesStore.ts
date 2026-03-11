import { promises as fs } from 'fs';
import path from 'path';

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'messages.json');

async function ensureFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE);
  } catch (error) {
    await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2));
  }
}

export interface StoredMessage {
  id: string;
  title: string;
  body: string;
  date: string;
  status: 'READ' | 'UNREAD';
  targetRole: string | null;
  recipientEmail: string | null;
  createdAt: string;
  updatedAt?: string;
}

export async function getAllMessages(): Promise<StoredMessage[]> {
  await ensureFile();
  const data = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

export async function saveAllMessages(messages: StoredMessage[]): Promise<void> {
  await fs.writeFile(DATA_FILE, JSON.stringify(messages, null, 2));
}

export async function createMessage(messageData: {
  title: string;
  body: string;
  targetRole?: string | null;
  recipientEmail?: string | null;
  date?: string;
}): Promise<StoredMessage> {
  const messages = await getAllMessages();
  const newMessage: StoredMessage = {
    id: `msg-${Date.now()}`,
    title: messageData.title,
    body: messageData.body,
    date: messageData.date || new Date().toISOString().split('T')[0],
    status: 'UNREAD',
    targetRole: messageData.targetRole || 'PARENT',
    recipientEmail: messageData.recipientEmail || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  messages.unshift(newMessage);
  await saveAllMessages(messages);
  return newMessage;
}

export async function getMessagesForRecipient(input: {
  email: string;
  role: string;
}): Promise<StoredMessage[]> {
  const messages = await getAllMessages();
  return messages.filter((message) => {
    if (message.recipientEmail && message.recipientEmail !== input.email) return false;
    if (message.targetRole && message.targetRole !== input.role) return false;
    return true;
  });
}

export async function markMessageRead(id: string, email: string): Promise<StoredMessage | null> {
  const messages = await getAllMessages();
  const index = messages.findIndex((message) => message.id === id);
  if (index === -1) return null;

  const message = messages[index];
  if (message.recipientEmail && message.recipientEmail !== email) return null;

  const updated = {
    ...message,
    status: 'READ',
    updatedAt: new Date().toISOString()
  };

  messages[index] = updated;
  await saveAllMessages(messages);
  return updated;
}
