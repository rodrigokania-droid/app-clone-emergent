import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { clientsAPI, productsAPI, ordersAPI } from '../../services/api';
import { useToast } from '../../hooks/use-toast';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const AddOrderModal = ({ open, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    client_id: '',
    delivery_date: '',
    return_date: '',
    payment_method: 'pix',
    notes: '',
    items: []
  });
  const [newItem, setNewItem] = useState({
    product_id: '',
    quantity: 1
  });
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    try {
      const [clientsData, productsData] = await Promise.all([
        clientsAPI.getAll(),
        productsAPI.getAll()
      ]);
      setClients(clientsData);
      setProducts(productsData);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar dados",
        variant: "destructive"
      });
    }
  };

  const addItem = () => {
    if (!newItem.product_id) return;
    
    const product = products.find(p => p.id === newItem.product_id);
    if (!product) return;
    
    const item = {
      product_id: product.id,
      name: product.name,
      quantity: parseInt(newItem.quantity),
      price: product.price
    };
    
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, item]
    }));
    
    setNewItem({ product_id: '', quantity: 1 });
  };

  const removeItem = (index) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.items.length === 0) {
      toast({
        title: "Erro",
        description: "Adicione pelo menos um item ao pedido",
        variant: "destructive"
      });
      return;
    }
    
    setLoading(true);
    
    try {
      const orderData = {
        ...formData,
        delivery_date: new Date(formData.delivery_date).toISOString(),
        return_date: new Date(formData.return_date).toISOString()
      };
      
      await ordersAPI.create(orderData);
      
      toast({
        title: "Sucesso!",
        description: "Pedido criado com sucesso",
      });
      
      // Reset form
      setFormData({
        client_id: '',
        delivery_date: '',
        return_date: '',
        payment_method: 'pix',
        notes: '',
        items: []
      });
      
      onSuccess?.();
      onClose();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao criar pedido",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const total = formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo Pedido</DialogTitle>
          <DialogDescription>
            Crie um novo pedido de locação
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client_id">Cliente *</Label>
            <select
              id="client_id"
              value={formData.client_id}
              onChange={(e) => setFormData(prev => ({ ...prev, client_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            >
              <option value="">Selecione um cliente</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="delivery_date">Data de Entrega *</Label>
              <Input
                id="delivery_date"
                type="datetime-local"
                value={formData.delivery_date}
                onChange={(e) => setFormData(prev => ({ ...prev, delivery_date: e.target.value }))}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="return_date">Data de Devolução *</Label>
              <Input
                id="return_date"
                type="datetime-local"
                value={formData.return_date}
                onChange={(e) => setFormData(prev => ({ ...prev, return_date: e.target.value }))}
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="payment_method">Método de Pagamento</Label>
            <select
              id="payment_method"
              value={formData.payment_method}
              onChange={(e) => setFormData(prev => ({ ...prev, payment_method: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="pix">PIX</option>
              <option value="credit_card">Cartão de Crédito</option>
              <option value="bank_transfer">Transferência Bancária</option>
              <option value="cash">Dinheiro</option>
            </select>
          </div>
          
          {/* Add Items Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Itens do Pedido</Label>
              <Badge variant="outline">
                Total: R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </Badge>
            </div>
            
            <div className="flex gap-2">
              <select
                value={newItem.product_id}
                onChange={(e) => setNewItem(prev => ({ ...prev, product_id: e.target.value }))}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Selecione um produto</option>
                {products.filter(p => p.available > 0).map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} (Disponível: {product.available})
                  </option>
                ))}
              </select>
              
              <Input
                type="number"
                value={newItem.quantity}
                onChange={(e) => setNewItem(prev => ({ ...prev, quantity: e.target.value }))}
                placeholder="Qtd"
                min="1"
                className="w-20"
              />
              
              <Button type="button" onClick={addItem} size="sm">
                <Plus size={16} />
              </Button>
            </div>
            
            {formData.items.length > 0 && (
              <div className="space-y-2">
                {formData.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        {item.quantity}x R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-green-600">
                        R$ {(item.quantity * item.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        onClick={() => removeItem(index)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Observações sobre o pedido..."
              rows={3}
            />
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Criando...
                </>
              ) : (
                'Criar Pedido'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddOrderModal;