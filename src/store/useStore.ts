import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'bar' | 'depot' | 'admin';
export type Lang = 'fr' | 'en';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  location: string;
  role: UserRole;
  avatar?: string;
  subscriptionEnd: string; // ISO date
  trialEnd: string;
  isBlocked: boolean;
}

export interface Notification {
  id: string;
  userId?: string;
  type: 'message' | 'order' | 'subscription' | 'alert';
  title: string;
  message: string;
  date: string;
  read: boolean;
  linkId?: string;
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
  role: string;
  entityId: string;
  createdAt: string;
}

export interface Drink {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  costPrice: number;
  stock: number;
  image: string;
  unit: string;
}

export interface SaleItem {
  drinkId: string;
  drinkName: string;
  quantity: number;
  price: number;
}

export interface Sale {
  id: string;
  ticketNumber: string;
  items: SaleItem[];
  total: number;
  amountPaid: number;
  change: number;
  status: 'paid' | 'pending' | 'change_pending';
  date: string;
  clientName?: string;
  barId: string;
}

export interface Order {
  id: string;
  barId: string;
  barName: string;
  depotId: string;
  depotName: string;
  items: SaleItem[];
  total: number;
  status: 'pending' | 'accepted' | 'rejected' | 'delivered' | 'confirmed';
  date: string;
  deliveryDate?: string;
  paymentMethod?: 'cash' | 'airtel' | 'moov';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  message: string;
  date: string;
  read: boolean;
}

export interface SubscriptionRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  duration: '1month' | '3months' | '6months' | '1year';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  lang: Lang;

  // Data
  drinks: Drink[];
  sales: Sale[];
  orders: Order[];
  employees: Employee[];
  notifications: Notification[];
  chatMessages: ChatMessage[];
  subscriptionRequests: SubscriptionRequest[];
  users: User[];

  // UI
  darkMode: boolean;
  currentPage: string;
  activeChat: string | null;
  notifOpen: boolean;

  // Actions
  setLang: (lang: Lang) => void;
  setDarkMode: (v: boolean) => void;
  setCurrentPage: (page: string) => void;
  setActiveChat: (id: string | null) => void;
  setNotifOpen: (v: boolean) => void;

  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;

  addDrink: (drink: Drink) => void;
  updateDrink: (id: string, data: Partial<Drink>) => void;
  deleteDrink: (id: string) => void;

  addSale: (sale: Sale) => void;
  updateSale: (id: string, data: Partial<Sale>) => void;

  addOrder: (order: Order) => void;
  updateOrder: (id: string, data: Partial<Order>) => void;

  addEmployee: (emp: Employee) => void;
  deleteEmployee: (id: string) => void;

  addNotification: (notif: Notification) => void;
  markNotifRead: (id: string) => void;
  markAllNotifsRead: () => void;

  sendMessage: (msg: ChatMessage) => void;
  markMessagesRead: (fromId: string, toId: string) => void;

  addSubscriptionRequest: (req: SubscriptionRequest) => void;
  updateSubscriptionRequest: (id: string, data: Partial<SubscriptionRequest>) => void;
  updateUserSubscription: (userId: string, months: number) => void;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  deleteUser: (userId: string) => void;
  addUser: (user: User) => void;
}

const SOBRAGA_DRINKS: Drink[] = [
  { id: 'd1', name: 'Régab Pression 65cl', category: 'Bière', brand: 'SOBRAGA', price: 1500, costPrice: 1000, stock: 120, image: '🍺', unit: 'bouteille' },
  { id: 'd2', name: 'Régab Pression 33cl', category: 'Bière', brand: 'SOBRAGA', price: 1000, costPrice: 700, stock: 200, image: '🍺', unit: 'bouteille' },
  { id: 'd3', name: 'Castel Beer 65cl', category: 'Bière', brand: 'SOBRAGA', price: 1200, costPrice: 800, stock: 150, image: '🍺', unit: 'bouteille' },
  { id: 'd4', name: 'Castel Beer 33cl', category: 'Bière', brand: 'SOBRAGA', price: 800, costPrice: 550, stock: 180, image: '🍺', unit: 'bouteille' },
  { id: 'd5', name: 'Guinness 65cl', category: 'Bière', brand: 'SOBRAGA', price: 1500, costPrice: 1050, stock: 80, image: '🍺', unit: 'bouteille' },
  { id: 'd6', name: 'Beaufort 65cl', category: 'Bière', brand: 'SOBRAGA', price: 1000, costPrice: 700, stock: 100, image: '🍺', unit: 'bouteille' },
  { id: 'd7', name: 'Coca-Cola 33cl', category: 'Soft', brand: 'SOBRAGA', price: 500, costPrice: 300, stock: 250, image: '🥤', unit: 'bouteille' },
  { id: 'd8', name: 'Fanta Orange 33cl', category: 'Soft', brand: 'SOBRAGA', price: 500, costPrice: 300, stock: 200, image: '🥤', unit: 'bouteille' },
  { id: 'd9', name: 'Sprite 33cl', category: 'Soft', brand: 'SOBRAGA', price: 500, costPrice: 300, stock: 180, image: '🥤', unit: 'bouteille' },
  { id: 'd10', name: 'Schweppes Tonic 33cl', category: 'Soft', brand: 'SOBRAGA', price: 600, costPrice: 400, stock: 120, image: '🥤', unit: 'bouteille' },
  { id: 'd11', name: 'Eau Minérale Calanda 1.5L', category: 'Eau', brand: 'SOBRAGA', price: 500, costPrice: 300, stock: 300, image: '💧', unit: 'bouteille' },
  { id: 'd12', name: 'Whisky Black Label', category: 'Spiritueux', brand: 'Import', price: 5000, costPrice: 3500, stock: 30, image: '🥃', unit: 'bouteille' },
];

const TODAY = new Date().toISOString();
const TRIAL_END = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
const SUB_END = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
// const EXPIRED = new Date(Date.now() - 1000).toISOString();

const DEMO_USERS: User[] = [
  {
    id: 'admin-001',
    name: 'Administrateur',
    email: 'admin@bar.com',
    phone: '077149726',
    businessName: 'BarDepot Pro Admin',
    location: 'Libreville, Gabon',
    role: 'admin',
    subscriptionEnd: SUB_END,
    trialEnd: TRIAL_END,
    isBlocked: false,
  },
  {
    id: 'bar-001',
    name: 'Jean-Pierre Moussavou',
    email: 'bar@test.com',
    phone: '074123456',
    businessName: 'Bar Le Président',
    location: 'Libreville, Akanda',
    role: 'bar',
    subscriptionEnd: SUB_END,
    trialEnd: TRIAL_END,
    isBlocked: false,
  },
  {
    id: 'depot-001',
    name: 'Marie Nzamba',
    email: 'depot@test.com',
    phone: '066987654',
    businessName: 'Dépôt SOBRAGA Centre',
    location: 'Libreville, Centre-Ville',
    role: 'depot',
    subscriptionEnd: SUB_END,
    trialEnd: TRIAL_END,
    isBlocked: false,
  },
];

const DEMO_EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'Rodrigue Obiang', phone: '077111222', role: 'Barman', entityId: 'bar-001', createdAt: TODAY },
  { id: 'e2', name: 'Sandrine Mboulou', phone: '066333444', role: 'Caissière', entityId: 'bar-001', createdAt: TODAY },
  { id: 'e3', name: 'Patrick Nzoghe', phone: '074555666', role: 'Livreur', entityId: 'depot-001', createdAt: TODAY },
];

const DEMO_SALES: Sale[] = [
  {
    id: 's1', ticketNumber: 'T-001',
    items: [{ drinkId: 'd1', drinkName: 'Régab 65cl', quantity: 3, price: 1500 }, { drinkId: 'd7', drinkName: 'Coca-Cola 33cl', quantity: 2, price: 500 }],
    total: 5500, amountPaid: 10000, change: 4500, status: 'paid', date: TODAY, barId: 'bar-001',
  },
  {
    id: 's2', ticketNumber: 'T-002',
    items: [{ drinkId: 'd3', drinkName: 'Castel Beer 65cl', quantity: 6, price: 1200 }],
    total: 7200, amountPaid: 0, change: 0, status: 'pending', date: TODAY, clientName: 'Client Inconnu', barId: 'bar-001',
  },
];

const DEMO_ORDERS: Order[] = [
  {
    id: 'o1', barId: 'bar-001', barName: 'Bar Le Président', depotId: 'depot-001', depotName: 'Dépôt SOBRAGA Centre',
    items: [{ drinkId: 'd1', drinkName: 'Régab 65cl', quantity: 24, price: 1000 }],
    total: 24000, status: 'pending', date: TODAY,
  },
];

const DEMO_MESSAGES: ChatMessage[] = [
  { id: 'msg1', senderId: 'bar-001', senderName: 'Bar Le Président', receiverId: 'depot-001', message: 'Bonjour, avez-vous du Régab 65cl en stock ?', date: TODAY, read: false },
  { id: 'msg2', senderId: 'depot-001', senderName: 'Dépôt SOBRAGA', receiverId: 'bar-001', message: 'Oui, nous avons 200 caisses disponibles !', date: TODAY, read: true },
];

const DEMO_NOTIFS: Notification[] = [
  { id: 'n1', userId: 'depot-001', type: 'order', title: 'Nouvelle commande', message: 'Bar Le Président a passe une commande de 24 Regab', date: TODAY, read: false, linkId: 'o1' },
  { id: 'n2', userId: 'bar-001', type: 'message', title: 'Nouveau message', message: 'Depot SOBRAGA vous a envoye un message', date: TODAY, read: false, linkId: 'depot-001' },
  { id: 'n3', userId: 'bar-001', type: 'subscription', title: 'Abonnement bientot expire', message: 'Votre abonnement expire dans 3 jours', date: TODAY, read: true },
];

export const useStore = create<AppState>()(
  persist(
    (set, _get) => ({
      currentUser: null,
      isAuthenticated: false,
      lang: 'fr',
      drinks: SOBRAGA_DRINKS,
      sales: DEMO_SALES,
      orders: DEMO_ORDERS,
      employees: DEMO_EMPLOYEES,
      notifications: DEMO_NOTIFS,
      chatMessages: DEMO_MESSAGES,
      subscriptionRequests: [],
      users: DEMO_USERS,
      darkMode: true,
      currentPage: 'dashboard',
      activeChat: null,
      notifOpen: false,

      setLang: (lang) => set({ lang }),
      setDarkMode: (v) => set({ darkMode: v }),
      setCurrentPage: (page) => set({ currentPage: page }),
      setActiveChat: (id) => set({ activeChat: id }),
      setNotifOpen: (v) => set({ notifOpen: v }),

      login: (user) => set({ currentUser: user, isAuthenticated: true }),
      logout: () => set({ currentUser: null, isAuthenticated: false, currentPage: 'dashboard' }),
      updateUser: (data) => set((s) => ({ currentUser: s.currentUser ? { ...s.currentUser, ...data } : null })),

      addDrink: (drink) => set((s) => ({ drinks: [...s.drinks, drink] })),
      updateDrink: (id, data) => set((s) => ({ drinks: s.drinks.map(d => d.id === id ? { ...d, ...data } : d) })),
      deleteDrink: (id) => set((s) => ({ drinks: s.drinks.filter(d => d.id !== id) })),

      addSale: (sale) => set((s) => ({ sales: [...s.sales, sale] })),
      updateSale: (id, data) => set((s) => ({ sales: s.sales.map(sale => sale.id === id ? { ...sale, ...data } : sale) })),

      addOrder: (order) => set((s) => ({ orders: [...s.orders, order] })),
      updateOrder: (id, data) => set((s) => ({ orders: s.orders.map(o => o.id === id ? { ...o, ...data } : o) })),

      addEmployee: (emp) => set((s) => ({ employees: [...s.employees, emp] })),
      deleteEmployee: (id) => set((s) => ({ employees: s.employees.filter(e => e.id !== id) })),

      addNotification: (notif) => set((s) => ({ notifications: [notif, ...s.notifications] })),
      markNotifRead: (id) => set((s) => ({ notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n) })),
      markAllNotifsRead: () => set((s) => ({ notifications: s.notifications.map(n => ({ ...n, read: true })) })),

      sendMessage: (msg) => set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
      markMessagesRead: (fromId, toId) => set((s) => ({
        chatMessages: s.chatMessages.map(m => m.senderId === fromId && m.receiverId === toId ? { ...m, read: true } : m)
      })),

      addSubscriptionRequest: (req) => set((s) => ({ subscriptionRequests: [...s.subscriptionRequests, req] })),
      updateSubscriptionRequest: (id, data) => set((s) => ({
        subscriptionRequests: s.subscriptionRequests.map(r => r.id === id ? { ...r, ...data } : r)
      })),
      updateUserSubscription: (userId, months) => set((s) => {
        const updatedUsers = s.users.map(u => {
          if (u.id === userId) {
            const base = new Date(u.subscriptionEnd) > new Date() ? new Date(u.subscriptionEnd) : new Date();
            base.setMonth(base.getMonth() + months);
            return { ...u, subscriptionEnd: base.toISOString(), isBlocked: false };
          }
          return u;
        });
        const currentUser = s.currentUser?.id === userId
          ? updatedUsers.find(u => u.id === userId) || s.currentUser
          : s.currentUser;
        return { users: updatedUsers, currentUser };
      }),
      blockUser: (userId) => set((s) => ({
        users: s.users.map(u => u.id === userId ? { ...u, isBlocked: true } : u)
      })),
      unblockUser: (userId) => set((s) => ({
        users: s.users.map(u => u.id === userId ? { ...u, isBlocked: false } : u)
      })),
      deleteUser: (userId) => set((s) => ({ users: s.users.filter(u => u.id !== userId) })),
      addUser: (user) => set((s) => ({ users: [...s.users, user] })),
    }),
    { name: 'bardepot-pro-storage' }
  )
);
