// Mock data for EstoqueNow clone

// Current user mock data
export const mockUser = {
  id: '1',
  name: 'João Silva',
  email: 'contato@decoracaofestas.com',
  company: 'Decoração Festas',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
  plan: 'Profissional',
  loginMethod: 'email'
};

// Products mock data
export const mockProducts = [
  {
    id: '1',
    name: 'Mesa Redonda Branca',
    category: 'Mobiliário',
    description: 'Mesa redonda para 8 pessoas, cor branca',
    quantity: 15,
    available: 12,
    price: 45.00,
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
    qrCode: 'QR001',
    dimensions: '1.5m diâmetro',
    status: 'available'
  },
  {
    id: '2',
    name: 'Cadeira Tiffany Dourada',
    category: 'Mobiliário',
    description: 'Cadeira modelo Tiffany na cor dourada',
    quantity: 50,
    available: 35,
    price: 12.00,
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
    qrCode: 'QR002',
    dimensions: '45cm x 45cm x 90cm',
    status: 'available'
  },
  {
    id: '3',
    name: 'Toalha de Mesa Rosa',
    category: 'Decoração',
    description: 'Toalha de mesa em tecido rosa para mesa redonda',
    quantity: 25,
    available: 18,
    price: 25.00,
    image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=300&fit=crop',
    qrCode: 'QR003',
    dimensions: '2.5m diâmetro',
    status: 'available'
  },
  {
    id: '4',
    name: 'Arranjo de Flores Centro',
    category: 'Decoração',
    description: 'Arranjo floral para centro de mesa',
    quantity: 20,
    available: 0,
    price: 35.00,
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
    qrCode: 'QR004',
    dimensions: '30cm x 30cm x 25cm',
    status: 'unavailable'
  },
  {
    id: '5',
    name: 'Kit Som e Microfone',
    category: 'Áudio',
    description: 'Kit completo de som com microfone sem fio',
    quantity: 5,
    available: 3,
    price: 150.00,
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop',
    qrCode: 'QR005',
    dimensions: '40cm x 30cm x 50cm',
    status: 'available'
  }
];

// Clients mock data
export const mockClients = [
  {
    id: '1',
    name: 'Maria Santos',
    email: 'maria@email.com',
    phone: '(11) 99999-1111',
    address: 'Rua das Flores, 123 - São Paulo/SP',
    totalOrders: 5,
    lastOrder: '2024-12-10',
    status: 'active',
    notes: 'Cliente VIP'
  },
  {
    id: '2',
    name: 'Carlos Oliveira',
    email: 'carlos@email.com',
    phone: '(11) 88888-2222',
    address: 'Av. Principal, 456 - São Paulo/SP',
    totalOrders: 2,
    lastOrder: '2024-12-05',
    status: 'active',
    notes: 'Prefere entrega'
  },
  {
    id: '3',
    name: 'Ana Costa',
    email: 'ana@email.com',
    phone: '(11) 77777-3333',
    address: 'Rua Nova, 789 - São Paulo/SP',
    totalOrders: 8,
    lastOrder: '2024-12-15',
    status: 'active',
    notes: 'Sempre pontual nos pagamentos'
  }
];

// Orders mock data
export const mockOrders = [
  {
    id: '001',
    client: 'Maria Santos',
    clientId: '1',
    date: '2024-12-20',
    deliveryDate: '2024-12-22',
    returnDate: '2024-12-23',
    status: 'confirmed',
    total: 350.00,
    items: [
      { productId: '1', name: 'Mesa Redonda Branca', quantity: 2, price: 45.00 },
      { productId: '2', name: 'Cadeira Tiffany Dourada', quantity: 16, price: 12.00 },
      { productId: '3', name: 'Toalha de Mesa Rosa', quantity: 2, price: 25.00 }
    ],
    paymentStatus: 'pending',
    paymentMethod: 'pix',
    notes: 'Festa de aniversário - 50 anos'
  },
  {
    id: '002',
    client: 'Carlos Oliveira',
    clientId: '2',
    date: '2024-12-18',
    deliveryDate: '2024-12-25',
    returnDate: '2024-12-26',
    status: 'pending',
    total: 180.00,
    items: [
      { productId: '5', name: 'Kit Som e Microfone', quantity: 1, price: 150.00 },
      { productId: '4', name: 'Arranjo de Flores Centro', quantity: 1, price: 35.00 }
    ],
    paymentStatus: 'pending',
    paymentMethod: 'credit_card',
    notes: 'Evento corporativo'
  },
  {
    id: '003',
    client: 'Ana Costa',
    clientId: '3',
    date: '2024-12-15',
    deliveryDate: '2024-12-20',
    returnDate: '2024-12-21',
    status: 'delivered',
    total: 425.00,
    items: [
      { productId: '1', name: 'Mesa Redonda Branca', quantity: 3, price: 45.00 },
      { productId: '2', name: 'Cadeira Tiffany Dourada', quantity: 20, price: 12.00 },
      { productId: '3', name: 'Toalha de Mesa Rosa', quantity: 3, price: 25.00 }
    ],
    paymentStatus: 'paid',
    paymentMethod: 'bank_transfer',
    notes: 'Casamento - Jardim'
  }
];

// Financial data mock
export const mockFinancial = {
  totalRevenue: 15480.00,
  monthlyRevenue: 2850.00,
  pendingPayments: 1250.00,
  paidOrders: 8,
  pendingOrders: 3,
  overdueOrders: 1
};

// Dashboard stats mock
export const mockDashboard = {
  totalProducts: 150,
  availableProducts: 124,
  totalClients: 45,
  activeOrders: 12,
  todayDeliveries: 3,
  todayReturns: 2,
  monthlyRevenue: 8540.00,
  pendingPayments: 2150.00
};

// Calendar events mock
export const mockEvents = [
  {
    id: '1',
    title: 'Entrega - Maria Santos',
    date: '2024-12-22',
    time: '14:00',
    type: 'delivery',
    orderId: '001'
  },
  {
    id: '2',
    title: 'Devolução - Ana Costa',
    date: '2024-12-21',
    time: '16:00',
    type: 'return',
    orderId: '003'
  },
  {
    id: '3',
    title: 'Entrega - Carlos Oliveira',
    date: '2024-12-25',
    time: '10:00',
    type: 'delivery',
    orderId: '002'
  }
];