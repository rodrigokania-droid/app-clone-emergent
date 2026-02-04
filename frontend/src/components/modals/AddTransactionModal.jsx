import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { financialAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';
import { Loader2, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const AddTransactionModal = ({ open, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'income',
    description: '',
    amount: '',
    method: 'pix',
    category: '',
    notes: ''
  });
  const { toast } = useToast();

  const transactionTypes = [
    { value: 'income', label: 'Receita', icon: ArrowUpRight, color: 'text-green-600' },
    { value: 'expense', label: 'Despesa', icon: ArrowDownRight, color: 'text-red-600' }
  ];

  const paymentMethods = [
    { value: 'pix', label: 'PIX' },
    { value: 'credit_card', label: 'Cartão de Crédito' },
    { value: 'bank_transfer', label: 'Transferência Bancária' },
    { value: 'cash', label: 'Dinheiro' },
    { value: 'check', label: 'Cheque' }
  ];

  const incomeCategories = [
    'Locação de Produtos',
    'Serviços de Entrega',
    'Taxa de Montagem',
    'Outros Serviços'
  ];

  const expenseCategories = [
    'Manutenção de Equipamentos',
    'Combustível',
    'Material de Limpeza',
    'Marketing',
    'Aluguel',
    'Salários',
    'Impostos',
    'Outros'
  ];

  const categories = formData.type === 'income' ? incomeCategories : expenseCategories;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const transactionData = {
        ...formData,
        amount: formData.type === 'expense' ? -Math.abs(parseFloat(formData.amount)) : parseFloat(formData.amount),
        date: new Date().toISOString(),
        status: 'completed'
      };
      
      await financialAPI.createTransaction(transactionData);
      
      toast({
        title: "Sucesso!",
        description: `${formData.type === 'income' ? 'Receita' : 'Despesa'} registrada com sucesso`,
      });
      
      // Reset form
      setFormData({
        type: 'income',
        description: '',
        amount: '',
        method: 'pix',
        category: '',
        notes: ''
      });
      
      onSuccess?.();
      onClose();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao registrar transação",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const selectedType = transactionTypes.find(t => t.type === formData.type);
  const TypeIcon = selectedType?.icon || DollarSign;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova Transação</DialogTitle>
          <DialogDescription>
            Registre uma nova receita ou despesa
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Transaction Type Toggle */}
          <div className="space-y-2">
            <Label>Tipo de Transação *</Label>
            <div className="flex rounded-lg bg-gray-100 p-1">
              {transactionTypes.map(type => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => handleChange('type', type.value)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                      formData.type === type.value
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon size={16} className={type.color} />
                    {type.label}
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Descrição *</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Ex: Pedido #001 - Casa Silva"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="amount">Valor (R$) *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              placeholder="0,00"
              min="0"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Categoria *</Label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            >
              <option value="">Selecione uma categoria</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="method">Método de Pagamento *</Label>
            <select
              id="method"
              value={formData.method}
              onChange={(e) => handleChange('method', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            >
              {paymentMethods.map(method => (
                <option key={method.value} value={method.value}>{method.label}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Informações adicionais..."
              rows={3}
            />
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className={formData.type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  <TypeIcon size={16} className="mr-2" />
                  Registrar {formData.type === 'income' ? 'Receita' : 'Despesa'}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddTransactionModal;