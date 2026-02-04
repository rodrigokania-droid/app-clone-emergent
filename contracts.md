# EstoqueNow - Backend Integration Contracts

## API Endpoints Structure

### Authentication
- `POST /api/auth/login` - Login com email/senha
- `POST /api/auth/qr-login` - Login com QR Code
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Obter dados do usuário logado

### Products (Estoque)
- `GET /api/products` - Listar todos os produtos
- `GET /api/products/:id` - Obter produto específico
- `POST /api/products` - Criar novo produto
- `PUT /api/products/:id` - Atualizar produto
- `DELETE /api/products/:id` - Excluir produto
- `GET /api/products/availability/:id/:startDate/:endDate` - Verificar disponibilidade

### Clients
- `GET /api/clients` - Listar todos os clientes
- `GET /api/clients/:id` - Obter cliente específico
- `POST /api/clients` - Criar novo cliente
- `PUT /api/clients/:id` - Atualizar cliente
- `DELETE /api/clients/:id` - Excluir cliente

### Orders
- `GET /api/orders` - Listar todos os pedidos
- `GET /api/orders/:id` - Obter pedido específico
- `POST /api/orders` - Criar novo pedido
- `PUT /api/orders/:id` - Atualizar pedido
- `DELETE /api/orders/:id` - Excluir pedido
- `PUT /api/orders/:id/status` - Atualizar status do pedido
- `PUT /api/orders/:id/payment` - Atualizar pagamento do pedido

### Dashboard
- `GET /api/dashboard/stats` - Estatísticas do dashboard
- `GET /api/dashboard/recent-orders` - Pedidos recentes
- `GET /api/dashboard/events` - Eventos da agenda

### Financial
- `GET /api/financial/summary` - Resumo financeiro
- `GET /api/financial/transactions` - Transações financeiras
- `POST /api/financial/transactions` - Criar nova transação

### Reports
- `GET /api/reports/products` - Relatório de produtos
- `GET /api/reports/clients` - Relatório de clientes
- `GET /api/reports/orders` - Relatório de pedidos
- `GET /api/reports/financial` - Relatório financeiro

## Data Models

### User
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String (hashed),
  company: String,
  avatar: String,
  plan: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Product
```javascript
{
  _id: ObjectId,
  name: String,
  category: String,
  description: String,
  quantity: Number,
  available: Number,
  price: Number,
  image: String,
  qrCode: String,
  dimensions: String,
  status: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Client
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  phone: String,
  address: String,
  totalOrders: Number,
  lastOrder: Date,
  status: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Order
```javascript
{
  _id: ObjectId,
  orderId: String,
  client: ObjectId,
  clientName: String,
  date: Date,
  deliveryDate: Date,
  returnDate: Date,
  status: String,
  total: Number,
  items: [{
    productId: ObjectId,
    name: String,
    quantity: Number,
    price: Number
  }],
  paymentStatus: String,
  paymentMethod: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Mock Data to Replace

### Frontend Mock Files
- `/app/frontend/src/data/mock.js` - Todos os dados mockados serão substituídos por chamadas de API

### Mock Data Mapping
- `mockUser` → GET /api/auth/me
- `mockProducts` → GET /api/products
- `mockClients` → GET /api/clients
- `mockOrders` → GET /api/orders
- `mockFinancial` → GET /api/financial/summary
- `mockDashboard` → GET /api/dashboard/stats
- `mockEvents` → GET /api/dashboard/events

## Backend Implementation Plan

1. **Setup MongoDB Models** - User, Product, Client, Order
2. **Authentication Middleware** - JWT tokens, login validation
3. **CRUD Controllers** - Para cada entidade
4. **Business Logic** - Cálculos de disponibilidade, estatísticas
5. **Validation** - Validação de dados de entrada
6. **Error Handling** - Tratamento de erros padronizado

## Frontend Integration Changes

1. **Create API Service** - `/app/frontend/src/services/api.js`
2. **Authentication Context** - Gerenciamento de estado de auth
3. **Replace Mock Imports** - Substituir imports de mock.js por chamadas de API
4. **Error Handling** - Tratamento de erros de API
5. **Loading States** - Estados de carregamento para todas as telas

## Security Considerations

- JWT tokens para autenticação
- Passwords hash com bcrypt
- Validação de entrada em todas as rotas
- Rate limiting para APIs
- CORS configurado adequadamente

## Testing Strategy

- Testar todas as rotas da API com diferentes cenários
- Validar integração frontend/backend
- Testar autenticação e autorização
- Verificar tratamento de erros