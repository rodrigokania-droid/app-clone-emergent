import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { 
  BarChart3, 
  TrendingUp, 
  Download,
  Filter,
  Calendar,
  Users,
  Package,
  DollarSign,
  FileText,
  PieChart
} from 'lucide-react';
import { dashboardAPI, ordersAPI, clientsAPI, productsAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const RelatoriosPage = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [selectedReport, setSelectedReport] = useState('overview');
  const { toast } = useToast();

  useEffect(() => {
    fetchReportData();
  }, [selectedPeriod, selectedReport]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      const [dashboardStats, orders, clients, products] = await Promise.all([
        dashboardAPI.getStats(),
        ordersAPI.getAll(),
        clientsAPI.getAll(),
        productsAPI.getAll()
      ]);
      
      // Processar dados para relatórios
      const now = new Date();
      const periodDays = parseInt(selectedPeriod);
      const startDate = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);
      
      const filteredOrders = orders.filter(order => 
        new Date(order.created_at) >= startDate
      );
      
      const topClients = clients
        .sort((a, b) => (b.total_orders || 0) - (a.total_orders || 0))
        .slice(0, 5);
      
      const topProducts = products
        .sort((a, b) => (a.quantity - a.available) - (b.quantity - b.available))
        .slice(0, 5);
      
      const categoryStats = products.reduce((acc, product) => {
        acc[product.category] = (acc[product.category] || 0) + 1;
        return acc;
      }, {});
      
      const monthlyRevenue = filteredOrders.reduce((acc, order) => {
        if (order.payment_status === 'paid') {
          const month = new Date(order.created_at).toISOString().slice(0, 7);
          acc[month] = (acc[month] || 0) + order.total;
        }
        return acc;
      }, {});
      
      setReportData({
        dashboardStats,
        filteredOrders,
        topClients,
        topProducts,
        categoryStats,
        monthlyRevenue,
        totalRevenue: filteredOrders.reduce((sum, order) => 
          order.payment_status === 'paid' ? sum + order.total : sum, 0
        ),
        avgOrderValue: filteredOrders.length > 0 ? 
          filteredOrders.reduce((sum, order) => sum + order.total, 0) / filteredOrders.length : 0
      });
      
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar dados dos relatórios",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const reportTypes = [
    { value: 'overview', label: 'Visão Geral', icon: BarChart3 },
    { value: 'financial', label: 'Financeiro', icon: DollarSign },
    { value: 'products', label: 'Produtos', icon: Package },
    { value: 'clients', label: 'Clientes', icon: Users }
  ];

  const periods = [
    { value: '7', label: 'Últimos 7 dias' },
    { value: '30', label: 'Últimos 30 dias' },
    { value: '90', label: 'Últimos 90 dias' },
    { value: '365', label: 'Último ano' }
  ];

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Relatórios</h1>
          <p className="text-gray-600">Análises e relatórios do seu negócio</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {periods.map(period => (
              <option key={period.value} value={period.value}>{period.label}</option>
            ))}
          </select>
          <Button className="bg-indigo-600 hover:bg-indigo-700">
            <Download size={18} className="mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Report Type Selector */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-2">
            {reportTypes.map(report => {
              const Icon = report.icon;
              return (
                <button
                  key={report.value}
                  onClick={() => setSelectedReport(report.value)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                    selectedReport === report.value
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Icon size={16} />
                  {report.label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Overview Report */}
      {selectedReport === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Receita Total</p>
                    <p className="text-2xl font-bold text-green-600">
                      R$ {(reportData?.totalRevenue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <DollarSign className="text-green-600" size={24} />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Pedidos</p>
                    <p className="text-2xl font-bold text-blue-600">{reportData?.filteredOrders.length || 0}</p>
                  </div>
                  <FileText className="text-blue-600" size={24} />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Ticket Médio</p>
                    <p className="text-2xl font-bold text-purple-600">
                      R$ {(reportData?.avgOrderValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <TrendingUp className="text-purple-600" size={24} />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Taxa de Conversão</p>
                    <p className="text-2xl font-bold text-indigo-600">85%</p>
                  </div>
                  <PieChart className="text-indigo-600" size={24} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Receita por Mês</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-around gap-2 p-4 bg-gray-50 rounded-lg">
                  {Object.entries(reportData?.monthlyRevenue || {}).map(([month, revenue]) => (
                    <div key={month} className="flex flex-col items-center">
                      <div 
                        className="bg-indigo-600 w-8 rounded-t transition-all hover:bg-indigo-700"
                        style={{ height: `${Math.max((revenue / Math.max(...Object.values(reportData?.monthlyRevenue || {}))) * 200, 20)}px` }}
                      />
                      <span className="text-xs text-gray-600 mt-2">
                        {new Date(month + '-01').toLocaleDateString('pt-BR', { month: 'short' })}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Distribution */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Produtos por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(reportData?.categoryStats || {}).map(([category, count]) => {
                    const total = Object.values(reportData?.categoryStats || {}).reduce((a, b) => a + b, 0);
                    const percentage = total > 0 ? (count / total) * 100 : 0;
                    
                    return (
                      <div key={category} className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900">{category}</span>
                            <span className="text-sm text-gray-600">{count} produtos</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-indigo-600 h-2 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Financial Report */}
      {selectedReport === 'financial' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Receita Total</p>
                  <p className="text-3xl font-bold text-green-600">
                    R$ {(reportData?.totalRevenue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-sm text-green-600 flex items-center justify-center gap-1 mt-2">
                    <TrendingUp size={16} />
                    +12% vs período anterior
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Pedidos Pagos</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {reportData?.filteredOrders.filter(o => o.payment_status === 'paid').length || 0}
                  </p>
                  <p className="text-sm text-blue-600">de {reportData?.filteredOrders.length || 0} pedidos</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Ticket Médio</p>
                  <p className="text-3xl font-bold text-purple-600">
                    R$ {(reportData?.avgOrderValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-sm text-purple-600">por pedido</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Status de Pagamentos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {reportData?.filteredOrders.filter(o => o.payment_status === 'paid').length || 0}
                  </p>
                  <p className="text-sm text-green-700">Pagos</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-yellow-600">
                    {reportData?.filteredOrders.filter(o => o.payment_status === 'pending').length || 0}
                  </p>
                  <p className="text-sm text-yellow-700">Pendentes</p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold text-red-600">
                    {reportData?.filteredOrders.filter(o => o.payment_status === 'overdue').length || 0}
                  </p>
                  <p className="text-sm text-red-700">Em Atraso</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Clients */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users size={20} />
              Top Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reportData?.topClients.map((client, index) => (
                <div key={client.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                      index === 0 ? 'bg-yellow-500' :
                      index === 1 ? 'bg-gray-400' :
                      index === 2 ? 'bg-amber-600' :
                      'bg-gray-300'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{client.name}</p>
                      <p className="text-sm text-gray-600">{client.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-indigo-600">{client.total_orders || 0}</p>
                    <p className="text-xs text-gray-500">pedidos</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package size={20} />
              Produtos Mais Utilizados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reportData?.topProducts.map((product, index) => {
                const usage = product.quantity - product.available;
                return (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        index === 0 ? 'bg-yellow-500' :
                        index === 1 ? 'bg-gray-400' :
                        index === 2 ? 'bg-amber-600' :
                        'bg-gray-300'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">{usage}</p>
                      <p className="text-xs text-gray-500">utilizados</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RelatoriosPage;