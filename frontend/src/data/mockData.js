// Mock data for the application

export const mockMessages = [
  {
    id: 1,
    content: '您好，我是客服小王，有什么可以帮您？',
    sender: '客服小王',
    timestamp: '14:30',
    isAgent: true,
  },
  {
    id: 2,
    content: '我想咨询一下真丝围巾的保养方法。',
    sender: '客户',
    timestamp: '14:31',
    isAgent: false,
  },
  {
    id: 3,
    content: '真丝围巾建议干洗，避免阳光直射，存放时最好平放或挂在衣架上。',
    sender: '客服小王',
    timestamp: '14:32',
    isAgent: true,
  },
  {
    id: 4,
    content: '好的，谢谢！我之前买的订单有物流问题。',
    sender: '客户',
    timestamp: '14:33',
    isAgent: false,
  },
];

export const mockProducts = [
  {
    id: 'prod_001',
    title: '100%桑蚕丝围巾',
    price: '299',
    originalPrice: '599',
    image: null,
    description: '高档桑蚕丝材质，柔软亲肤，四季可用。',
  },
  {
    id: 'prod_002',
    title: '真丝睡衣套装',
    price: '459',
    originalPrice: '899',
    image: null,
    description: '舒适透气，提升睡眠质量。',
  },
  {
    id: 'prod_003',
    title: '丝绸床品四件套',
    price: '1299',
    originalPrice: '2599',
    image: null,
    description: '奢华质感，打造高端卧室体验。',
  },
];

export const mockOrders = [
  {
    orderId: 'TB20240515001',
    status: 'shipped',
    items: [
      { name: '100%桑蚕丝围巾', quantity: 1, price: '299' },
      { name: '真丝保养液', quantity: 2, price: '89' },
    ],
    totalPrice: '477',
    orderDate: '2024-05-15 10:30',
    shippingDate: '2024-05-16 09:15',
  },
  {
    orderId: 'TB20240510002',
    status: 'completed',
    items: [
      { name: '真丝睡衣套装', quantity: 1, price: '459' },
    ],
    totalPrice: '459',
    orderDate: '2024-05-10 14:20',
    shippingDate: '2024-05-11 08:30',
  },
];

export const quickReplies = [
  '您好，有什么可以帮您？',
  '请稍等，我查一下订单。',
  '已为您记录，会尽快处理。',
  '建议您查看商品详情页。',
  '感谢您的支持！',
];

export const chatList = [
  {
    id: 'chat_001',
    customerName: '张小姐',
    lastMessage: '我想咨询一下真丝围巾...',
    timestamp: '14:31',
    unread: 2,
    avatar: null,
  },
  {
    id: 'chat_002',
    customerName: '李先生',
    lastMessage: '订单已发货，谢谢！',
    timestamp: '13:45',
    unread: 0,
    avatar: null,
  },
  {
    id: 'chat_003',
    customerName: '王女士',
    lastMessage: '产品质量不错。',
    timestamp: '12:20',
    unread: 1,
    avatar: null,
  },
];

export const dashboardStats = [
  { title: '今日会话', value: '128', change: '+12%', color: '#FF5000' },
  { title: '平均响应时间', value: '2.3分钟', change: '-5%', color: '#52C41A' },
  { title: '客户满意度', value: '98%', change: '+2%', color: '#1890FF' },
  { title: '解决率', value: '95%', change: '+3%', color: '#722ED1' },
];

export const trendData = [
  { date: '周一', value: 45 },
  { date: '周二', value: 62 },
  { date: '周三', value: 78 },
  { date: '周四', value: 53 },
  { date: '周五', value: 89 },
  { date: '周六', value: 96 },
  { date: '周日', value: 72 },
];

export const hotTopics = [
  { topic: '真丝保养', count: 56, trend: 'up' },
  { topic: '物流查询', count: 48, trend: 'up' },
  { topic: '产品推荐', count: 35, trend: 'down' },
  { topic: '退换货政策', count: 29, trend: 'stable' },
  { topic: '面料材质', count: 24, trend: 'up' },
];

export const agentStatus = [
  { id: 'agent_001', name: '客服小王', status: 'online', chats: 5, avatar: null },
  { id: 'agent_002', name: '客服小李', status: 'online', chats: 3, avatar: null },
  { id: 'agent_003', name: '客服小张', status: 'away', chats: 1, avatar: null },
  { id: 'agent_004', name: '客服小陈', status: 'offline', chats: 0, avatar: null },
];