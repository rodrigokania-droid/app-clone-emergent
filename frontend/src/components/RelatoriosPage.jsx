import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { 
  BarChart3, 
  TrendingUp, 
  Download,
  Calendar,
  Users,
  Package,
  DollarSign,
  FileText,
  PieChart
} from 'lucide-react';
import { dashboardAPI, ordersAPI, clientsAPI, productsAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';
import ExportReportModal from './modals/ExportReportModal';

const RelatoriosPage = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [selectedReport, setSelectedReport] = useState('overview');
  const [showExportModal, setShowExportModal] = useState(false);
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
      
      const totalRevenue = orders
        .filter(order => order.payment_status === 'paid')
        .reduce((sum, order) => sum + order.total, 0);
      
      const avgOrderValue = orders.length > 0 ? 
        totalRevenue / orders.length : 0;
      
      setReportData({
        dashboardStats,
        orders: orders.slice(0, 10),
        clients: clients.slice(0, 5),
        products: products.slice(0, 5),
        totalRevenue,
        avgOrderValue
      });
      
    } catch (error) {
      console.error('Error loading reports:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar relatórios",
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
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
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
          <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setShowExportModal(true)}>
            <Download size={18} className="mr-2" />
            Exportar
          </Button>
        </div>
      </div>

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

      <div className="space-y-6">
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
                  <p className="text-2xl font-bold text-blue-600">{reportData?.orders?.length || 0}</p>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Receita por Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <BarChart3 size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Gráfico de receita mensal</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Top Produtos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportData?.products?.slice(0, 5).map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-indigo-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">{product.available}</p>
                      <p className="text-xs text-gray-500">disponível</p>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8">
                    <Package size={48} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Carregando produtos...</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users size={20} />
              Top Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reportData?.clients?.map((client, index) => (
                <div key={client.id} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-indigo-600">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{client.name}</p>
                      <p className="text-sm text-gray-600">{client.email}</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-indigo-600">{client.total_orders || 0}</p>
                    <p className="text-xs text-gray-500">pedidos</p>
                  </div>
                </div>
              )) || (
                <div className="col-span-full text-center py-8">
                  <Users size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Carregando clientes...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <ExportReportModal
        open={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
};

export default RelatoriosPage;