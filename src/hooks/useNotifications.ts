import { create } from "zustand";

export type Notification = {
  id: string;
  userId: string;
  actorId: string;
  commentId: string;
  createdAt: string;
  read: boolean;
};

type State = { items: Notification[] };
type Actions = {
  addMany: (n: Notification[]) => void;
  markAllRead: (userId: string) => void;
  unreadCount: (userId: string) => number;
  forUser: (userId: string) => Notification[];
};

export const useNotifications = create<State & Actions>((set, get) => ({
  items: [],
  addMany: (n) => set((s) => ({ items: [...n, ...s.items] })),
  markAllRead: (userId) =>
    set((s) => ({
      items: s.items.map((i) =>
        i.userId === userId ? { ...i, read: true } : i
      ),
    })),
  unreadCount: (userId) =>
    get().items.filter((i) => i.userId === userId && !i.read).length,
  forUser: (userId) => get().items.filter((i) => i.userId === userId),
}));
