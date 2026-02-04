import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Calendar, 
  Filter,
  CreditCard,
  Banknote,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from 'lucide-react';
import { ordersAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';
import AddTransactionModal from './modals/AddTransactionModal';

const FinanceiroPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterType, setFilterType] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchFinancialData();
  }, [selectedMonth, selectedYear]);

  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      const ordersData = await ordersAPI.getAll();
      
      // Simular dados financeiros baseados nos pedidos
      const financialTransactions = [];
      ordersData.forEach(order => {
        if (order.payment_status === 'paid') {
          financialTransactions.push({
            id: `income_${order.id}`,
            type: 'income',
            description: `Pedido #${order.order_id} - ${order.client_name}`,
            amount: order.total,
            date: order.created_at,
            method: order.payment_method || 'pix',
            status: 'completed'
          });
        }
      });
      
      // Adicionar algumas despesas simuladas
      const expenses = [
        {
          id: 'exp_1',
          type: 'expense',
          description: 'Manutenção de Equipamentos',
          amount: -350.00,
          date: new Date().toISOString(),
          method: 'bank_transfer',
          status: 'completed'
        },
        {
          id: 'exp_2',
          type: 'expense', 
          description: 'Combustível - Entregas',
          amount: -180.50,
          date: new Date().toISOString(),
          method: 'credit_card',
          status: 'completed'
        }
      ];
      
      const allTransactions = [...financialTransactions, ...expenses];
      setTransactions(allTransactions);
      
      // Calcular resumo
      const totalIncome = financialTransactions.reduce((sum, t) => sum + t.amount, 0);
      const totalExpenses = Math.abs(expenses.reduce((sum, t) => sum + t.amount, 0));
      const netProfit = totalIncome - totalExpenses;
      
      setSummary({
        totalIncome,
        totalExpenses,
        netProfit,
        transactionCount: allTransactions.length
      });
      
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar dados financeiros",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    const matchesMonth = transactionDate.getMonth() === selectedMonth;
    const matchesYear = transactionDate.getFullYear() === selectedYear;
    const matchesType = filterType === 'all' || transaction.type === filterType;
    
    return matchesMonth && matchesYear && matchesType;
  });

  const getTransactionIcon = (type, method) => {
    if (type === 'income') {
      return <ArrowUpRight className="text-green-600" size={20} />;
    } else {
      return <ArrowDownRight className="text-red-600" size={20} />;
    }
  };

  const getMethodIcon = (method) => {
    switch(method) {
      case 'credit_card':
        return <CreditCard size={16} />;
      case 'bank_transfer':
        return <Banknote size={16} />;
      case 'pix':
        return <DollarSign size={16} />;
      default:
        return <DollarSign size={16} />;
    }
  };

  const getMethodLabel = (method) => {
    const methods = {
      credit_card: 'Cartão de Crédito',
      bank_transfer: 'Transferência',
      pix: 'PIX',
      cash: 'Dinheiro'
    };
    return methods[method] || method;
  };

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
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
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20" />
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Financeiro</h1>
          <p className="text-gray-600">Controle financeiro e fluxo de caixa</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus size={18} className="mr-2" />
            Nova Transação
          </Button>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {months.map((month, index) => (
              <option key={index} value={index}>{month}</option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {[2023, 2024, 2025].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Receitas</p>
                <p className="text-2xl font-bold text-green-600">
                  R$ {(summary?.totalIncome || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Despesas</p>
                <p className="text-2xl font-bold text-red-600">
                  R$ {(summary?.totalExpenses || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <TrendingDown className="text-red-600" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Lucro Líquido</p>
                <p className={`text-2xl font-bold ${
                  (summary?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  R$ {(summary?.netProfit || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <PieChart className="text-indigo-600" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Transações</p>
                <p className="text-2xl font-bold text-gray-900">{filteredTransactions.length}</p>
              </div>
              <DollarSign className="text-gray-600" size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex rounded-xl bg-gray-100 p-1">
              <button
                onClick={() => setFilterType('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filterType === 'all'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Todas
              </button>
              <button
                onClick={() => setFilterType('income')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filterType === 'income'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Receitas
              </button>
              <button
                onClick={() => setFilterType('expense')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filterType === 'expense'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Despesas
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign size={20} />
            Movimentações - {months[selectedMonth]} {selectedYear}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    transaction.type === 'income' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {getTransactionIcon(transaction.type, transaction.method)}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{transaction.description}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>{new Date(transaction.date).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {getMethodIcon(transaction.method)}
                        <span>{getMethodLabel(transaction.method)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className={`text-lg font-bold ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : ''}R$ {Math.abs(transaction.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <Badge 
                    className={transaction.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                  >
                    {transaction.status === 'completed' ? 'Concluída' : 'Pendente'}
                  </Badge>
                </div>
              </div>
            ))}
            
            {filteredTransactions.length === 0 && (
              <div className="text-center py-12">
                <DollarSign size={64} className="text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma movimentação encontrada</h3>
                <p className="text-gray-500">Não há transações para {months[selectedMonth]} de {selectedYear}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <AddTransactionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          fetchFinancialData();
          toast({
            title: "Transação registrada!",
            description: "A transação foi adicionada com sucesso"
          });
        }}
      />
    </div>
  );
};

export default FinanceiroPage;