import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { 
  Truck, 
  Calendar, 
  MapPin, 
  Clock, 
  Package,
  User,
  CheckCircle,
  AlertCircle,
  Navigation
} from 'lucide-react';
import { ordersAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const LogisticaPage = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewType, setViewType] = useState('deliveries'); // 'deliveries' or 'returns'
  const { toast } = useToast();

  useEffect(() => {
    fetchLogisticData();
  }, [selectedDate]);

  const fetchLogisticData = async () => {
    try {
      setLoading(true);
      const ordersData = await ordersAPI.getAll();
      
      // Filtrar entregas para a data selecionada
      const todayDeliveries = ordersData.filter(order => {
        const deliveryDate = new Date(order.delivery_date).toISOString().split('T')[0];
        return deliveryDate === selectedDate;
      });
      
      // Filtrar devoluções para a data selecionada  
      const todayReturns = ordersData.filter(order => {
        const returnDate = new Date(order.return_date).toISOString().split('T')[0];
        return returnDate === selectedDate;
      });
      
      setDeliveries(todayDeliveries);
      setReturns(todayReturns);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar dados de logística",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'delivered':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'in_transit':
        return <Truck className="text-blue-600" size={20} />;
      case 'pending':
        return <Clock className="text-yellow-600" size={20} />;
      default:
        return <AlertCircle className="text-gray-400" size={20} />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Pendente', className: 'bg-yellow-100 text-yellow-800' },
      in_transit: { label: 'Em Trânsito', className: 'bg-blue-100 text-blue-800' },
      delivered: { label: 'Entregue', className: 'bg-green-100 text-green-800' },
      returned: { label: 'Devolvido', className: 'bg-purple-100 text-purple-800' }
    };
    
    const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const currentList = viewType === 'deliveries' ? deliveries : returns;
  const pendingCount = currentList.filter(item => item.status === 'pending').length;
  const completedCount = currentList.filter(item => 
    item.status === 'delivered' || item.status === 'returned'
  ).length;

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Logística</h1>
          <p className="text-gray-600">Controle de entregas e devoluções</p>
        </div>
        <div className="flex items-center gap-3">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="h-11 rounded-xl"
          />
          <div className="flex rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setViewType('deliveries')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewType === 'deliveries'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Entregas
            </button>
            <button
              onClick={() => setViewType('returns')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewType === 'returns'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Devoluções
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {viewType === 'deliveries' ? 'Entregas Hoje' : 'Devoluções Hoje'}
                </p>
                <p className="text-2xl font-bold text-gray-900">{currentList.length}</p>
              </div>
              <Truck className="text-blue-600" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              </div>
              <Clock className="text-yellow-600" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Concluídas</p>
                <p className="text-2xl font-bold text-green-600">{completedCount}</p>
              </div>
              <CheckCircle className="text-green-600" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Taxa de Sucesso</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {currentList.length > 0 ? Math.round((completedCount / currentList.length) * 100) : 0}%
                </p>
              </div>
              <CheckCircle className="text-indigo-600" size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Logistics List */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {viewType === 'deliveries' ? <Truck size={20} /> : <Package size={20} />}
            {viewType === 'deliveries' ? 'Entregas' : 'Devoluções'} - {new Date(selectedDate).toLocaleDateString('pt-BR')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentList.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-xl p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      {getStatusIcon(item.status)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">#{item.order_id}</h3>
                      <p className="text-sm text-gray-600">{item.client_name}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {getStatusBadge(item.status)}
                    <Button variant="outline" size="sm">
                      <Navigation size={16} className="mr-1" />
                      Rota
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="text-gray-400" size={16} />
                    <div>
                      <p className="text-xs text-gray-500">Data Programada</p>
                      <p className="text-sm font-medium">
                        {viewType === 'deliveries' ? 
                          new Date(item.delivery_date).toLocaleDateString('pt-BR') :
                          new Date(item.return_date).toLocaleDateString('pt-BR')
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Clock className="text-gray-400" size={16} />
                    <div>
                      <p className="text-xs text-gray-500">Horário</p>
                      <p className="text-sm font-medium">
                        {Math.floor(Math.random() * 12) + 8}:{String(Math.floor(Math.random() * 60)).padStart(2, '0')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <MapPin className="text-gray-400 mt-0.5" size={16} />
                    <div>
                      <p className="text-xs text-gray-500">Endereço</p>
                      <p className="text-sm font-medium line-clamp-2">Rua Exemplo, 123 - São Paulo/SP</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <p className="text-xs text-gray-500 mb-2">Itens</p>
                  <div className="flex flex-wrap gap-2">
                    {item.items.slice(0, 4).map((product, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {product.name} ({product.quantity}x)
                      </Badge>
                    ))}
                    {item.items.length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{item.items.length - 4} itens
                      </Badge>
                    )}
                  </div>
                </div>
                
                {item.notes && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-1">Observações</p>
                    <p className="text-sm text-gray-600 bg-yellow-50 p-2 rounded">{item.notes}</p>
                  </div>
                )}
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>Valor: <strong className="text-green-600">
                      R$ {item.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </strong></span>
                    <span>Motorista: <strong>João Silva</strong></span>
                    <span>Veículo: <strong>VAN-001</strong></span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Marcar como {viewType === 'deliveries' ? 'Entregue' : 'Devolvido'}
                    </Button>
                    <Button variant="outline" size="sm">
                      Detalhes
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {currentList.length === 0 && (
              <div className="text-center py-12">
                <Truck size={64} className="text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhuma {viewType === 'deliveries' ? 'entrega' : 'devolução'} programada
                </h3>
                <p className="text-gray-500">
                  Não há {viewType === 'deliveries' ? 'entregas' : 'devoluções'} agendadas para {new Date(selectedDate).toLocaleDateString('pt-BR')}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LogisticaPage;