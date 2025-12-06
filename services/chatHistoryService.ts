
import { ChatSession, Message, Sender } from "../types";

const STORAGE_KEY = 'doodle_chats_v1';

export const saveChat = (session: ChatSession) => {
  const existing = loadChats();
  const index = existing.findIndex(c => c.id === session.id);
  
  // Auto-generate title if it's "New Chat" and has messages
  let updatedSession = { ...session };
  if (session.title === 'New Chat' && session.messages.length > 0) {
      const firstUserMsg = session.messages.find(m => m.sender === Sender.USER);
      if (firstUserMsg) {
          updatedSession.title = firstUserMsg.text.slice(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '');
      }
  }
  updatedSession.updatedAt = Date.now();

  if (index >= 0) {
    existing[index] = updatedSession;
  } else {
    existing.unshift(updatedSession);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  return updatedSession;
};

export const loadChats = (): ChatSession[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const createNewSession = (): ChatSession => {
  return {
    id: Date.now().toString(),
    title: 'New Chat',
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
};

export const deleteChat = (id: string) => {
    const chats = loadChats().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    return chats;
};

export const groupChatsByDate = (chats: ChatSession[]) => {
    const today = new Date().setHours(0,0,0,0);
    const yesterday = new Date(today - 86400000).setHours(0,0,0,0);
    const last7Days = new Date(today - 86400000 * 7).setHours(0,0,0,0);

    const groups = {
        'Today': [] as ChatSession[],
        'Yesterday': [] as ChatSession[],
        'Previous 7 Days': [] as ChatSession[],
        'Older': [] as ChatSession[]
    };

    chats.sort((a, b) => b.updatedAt - a.updatedAt).forEach(chat => {
        const chatDate = new Date(chat.updatedAt).setHours(0,0,0,0);
        if (chatDate === today) groups['Today'].push(chat);
        else if (chatDate === yesterday) groups['Yesterday'].push(chat);
        else if (chatDate >= last7Days) groups['Previous 7 Days'].push(chat);
        else groups['Older'].push(chat);
    });

    return groups;
};
