/** أنواع صفحة واتس في اللوحة. البيانات دلوقتي تجريبية لحد ما يتوصل رقم المتجر. */

export type WaDirection = 'in' | 'out';

export type WaConversation = {
  id: string;
  customerPhone: string;
  customerName: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
};

export type WaMessage = {
  id: string;
  conversationId: string;
  direction: WaDirection;
  body: string;
  product?: { id: string; name: string; size: string; price: number; image: string };
  at: string;
};

export type WaQuickReply = { id: string; title: string; body: string; active: boolean };

export type WaRuleKind = 'welcome' | 'off_hours' | 'keyword';

export type WaAutoRule = {
  id: string;
  kind: WaRuleKind;
  keyword: string;
  reply: string;
  active: boolean;
};

export type WaCustomerSummary = {
  name: string;
  phone: string;
  ordersCount: number;
  ordersValue: number;
  lastOrderId: string;
};
