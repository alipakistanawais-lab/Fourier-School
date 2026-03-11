const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'messages.json');

async function ensureFile() {
  try {
    await fs.access(DATA_FILE);
  } catch (error) {
    await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2));
  }
}

async function getAllMessages() {
  await ensureFile();
  const data = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

async function saveAllMessages(messages) {
  await fs.writeFile(DATA_FILE, JSON.stringify(messages, null, 2));
}

async function createMessage(messageData) {
  const messages = await getAllMessages();
  const newMessage = {
    id: `msg-${Date.now()}`,
    title: messageData.title,
    body: messageData.body,
    date: messageData.date || new Date().toISOString().split('T')[0],
    status: 'UNREAD',
    targetRole: messageData.targetRole || 'PARENT',
    recipientEmail: messageData.recipientEmail || null,
    createdBy: messageData.createdBy || null,
    createdByRole: messageData.createdByRole || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  messages.unshift(newMessage);
  await saveAllMessages(messages);
  return newMessage;
}

async function getMessagesForRecipient({ email, role }) {
  const messages = await getAllMessages();
  return messages.filter((message) => {
    if (message.recipientEmail && message.recipientEmail !== email) return false;
    if (message.targetRole && message.targetRole !== role) return false;
    return true;
  });
}

async function markMessageRead(id, email) {
  const messages = await getAllMessages();
  const index = messages.findIndex((message) => message.id === id);
  if (index === -1) return null;

  const message = messages[index];
  if (message.recipientEmail && message.recipientEmail !== email) return null;

  messages[index] = {
    ...message,
    status: 'READ',
    updatedAt: new Date().toISOString()
  };

  await saveAllMessages(messages);
  return messages[index];
}

module.exports = {
  getAllMessages,
  getMessagesForRecipient,
  markMessageRead,
  createMessage
};
