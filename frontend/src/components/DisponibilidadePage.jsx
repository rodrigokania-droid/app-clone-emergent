import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { Calendar } from './ui/calendar';
import { 
  Search, 
  Calendar as CalendarIcon, 
  Package, 
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { productsAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const DisponibilidadePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [availabilityData, setAvailabilityData] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0 && startDate && endDate) {
      checkAvailability();
    }
  }, [products, startDate, endDate]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getAll();
      setProducts(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar produtos",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = () => {
    // Simular verificação de disponibilidade por período
    const availability = products.map(product => ({
      ...product,
      availableInPeriod: Math.max(0, product.available - Math.floor(Math.random() * 3)),
      reservedInPeriod: Math.floor(Math.random() * 3),
      status: product.available > 0 ? 
        (Math.random() > 0.3 ? 'available' : 'partial') : 'unavailable'
    }));
    
    setAvailabilityData(availability);
  };

  const filteredProducts = availabilityData.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status, availableQty) => {
    switch(status) {
      case 'available':
        return <Badge className="bg-green-100 text-green-800">Disponível ({availableQty})</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800">Parcial ({availableQty})</Badge>;
      case 'unavailable':
        return <Badge variant="destructive">Indisponível</Badge>;
      default:
        return <Badge variant="secondary">Desconhecido</Badge>;
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'available':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'partial':
        return <Clock className="text-yellow-600" size={20} />;
      case 'unavailable':
        return <AlertCircle className="text-red-600" size={20} />;
      default:
        return <Package className="text-gray-400" size={20} />;
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Disponibilidade</h1>
        <p className="text-gray-600">Consulte a disponibilidade dos produtos por período</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Date Range Selection */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon size={20} />
                Período de Consulta
              </CardTitle>
              <CardDescription>
                Selecione o período para verificar disponibilidade
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Data Inicial</label>
                  <Input
                    type="date"
                    value={startDate?.toISOString().split('T')[0]}
                    onChange={(e) => setStartDate(new Date(e.target.value))}
                    className="h-11 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Data Final</label>
                  <Input
                    type="date"
                    value={endDate?.toISOString().split('T')[0]}
                    onChange={(e) => setEndDate(new Date(e.target.value))}
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Search */}
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Buscar produtos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 rounded-xl"
                />
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Resultados da Consulta</CardTitle>
              <CardDescription>
                {filteredProducts.length} produtos encontrados para o período de{' '}
                {startDate?.toLocaleDateString('pt-BR')} a {endDate?.toLocaleDateString('pt-BR')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusIcon(product.status)}
                          <h3 className="font-semibold text-gray-900">{product.name}</h3>
                          {getStatusBadge(product.status, product.availableInPeriod)}
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-3">{product.description}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-500">Total</p>
                            <p className="font-medium">{product.quantity} unidades</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Disponível</p>
                            <p className="font-medium text-green-600">{product.availableInPeriod} unidades</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Reservado</p>
                            <p className="font-medium text-yellow-600">{product.reservedInPeriod} unidades</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Preço</p>
                            <p className="font-medium text-indigo-600">
                              R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {filteredProducts.length === 0 && (
                  <div className="text-center py-8">
                    <Package size={48} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhum produto encontrado para este período</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary Panel */}
        <div className="space-y-6">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Resumo do Período</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <span className="text-sm font-medium">Disponíveis</span>
                  </div>
                  <span className="font-bold text-green-600">
                    {availabilityData.filter(p => p.status === 'available').length}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="text-yellow-600" size={20} />
                    <span className="text-sm font-medium">Parciais</span>
                  </div>
                  <span className="font-bold text-yellow-600">
                    {availabilityData.filter(p => p.status === 'partial').length}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="text-red-600" size={20} />
                    <span className="text-sm font-medium">Indisponíveis</span>
                  </div>
                  <span className="font-bold text-red-600">
                    {availabilityData.filter(p => p.status === 'unavailable').length}
                  </span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total de Produtos</span>
                    <span className="font-bold">{availabilityData.length}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Dicas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-gray-600">
                <p>• <strong>Verde:</strong> Produto totalmente disponível no período</p>
                <p>• <strong>Amarelo:</strong> Disponibilidade limitada no período</p>
                <p>• <strong>Vermelho:</strong> Produto indisponível no período</p>
                <p>• Selecione datas específicas para verificar conflitos de agenda</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DisponibilidadePage;