import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { useToast } from '../hooks/use-toast';
import { Loader2, Download, FileText, FileSpreadsheet, FileImage } from 'lucide-react';

const ExportReportModal = ({ open, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [exportOptions, setExportOptions] = useState({
    format: 'pdf',
    period: '30',
    includeCharts: true,
    includeDetails: true,
    reports: {
      overview: true,
      financial: true,
      products: false,
      clients: false,
      orders: false
    }
  });
  const { toast } = useToast();

  const formatOptions = [
    { value: 'pdf', label: 'PDF', icon: FileText, description: 'Relatório completo em PDF' },
    { value: 'excel', label: 'Excel', icon: FileSpreadsheet, description: 'Planilha para análise detalhada' },
    { value: 'csv', label: 'CSV', icon: FileText, description: 'Dados em formato CSV' }
  ];

  const periodOptions = [
    { value: '7', label: 'Últimos 7 dias' },
    { value: '30', label: 'Últimos 30 dias' },
    { value: '90', label: 'Últimos 90 dias' },
    { value: '365', label: 'Último ano' },
    { value: 'custom', label: 'Período personalizado' }
  ];

  const reportTypes = [
    { key: 'overview', label: 'Visão Geral', description: 'Métricas principais e KPIs' },
    { key: 'financial', label: 'Financeiro', description: 'Receitas, despesas e fluxo de caixa' },
    { key: 'products', label: 'Produtos', description: 'Análise de estoque e produtos' },
    { key: 'clients', label: 'Clientes', description: 'Perfil e histórico de clientes' },
    { key: 'orders', label: 'Pedidos', description: 'Histórico e análise de pedidos' }
  ];

  const handleExport = async () => {
    setLoading(true);
    
    try {
      // Simular geração do relatório
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simular download do arquivo
      const fileName = `relatorio-estoquenow-${exportOptions.period}dias.${exportOptions.format}`;
      
      toast({
        title: "Relatório exportado!",
        description: `${fileName} foi gerado com sucesso`,
      });
      
      // Simular download
      const link = document.createElement('a');
      link.href = '#';
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      onClose();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao gerar relatório",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (section, key, value) => {
    if (section) {
      setExportOptions(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [key]: value
        }
      }));
    } else {
      setExportOptions(prev => ({
        ...prev,
        [key]: value
      }));
    }
  };

  const selectedFormat = formatOptions.find(f => f.value === exportOptions.format);
  const FormatIcon = selectedFormat?.icon || FileText;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Exportar Relatórios</DialogTitle>
          <DialogDescription>
            Configure as opções de exportação dos relatórios
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label>Formato do Arquivo</Label>
            <div className="grid grid-cols-1 gap-2">
              {formatOptions.map(format => {
                const Icon = format.icon;
                return (
                  <button
                    key={format.value}
                    type="button"
                    onClick={() => handleOptionChange(null, 'format', format.value)}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
                      exportOptions.format === format.value
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon size={20} className="text-gray-600 mt-0.5" />
                    <div className="text-left">
                      <p className="font-medium text-gray-900">{format.label}</p>
                      <p className="text-sm text-gray-600">{format.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          
          {/* Period Selection */}
          <div className="space-y-3">
            <Label>Período dos Dados</Label>
            <select
              value={exportOptions.period}
              onChange={(e) => handleOptionChange(null, 'period', e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {periodOptions.map(period => (
                <option key={period.value} value={period.value}>{period.label}</option>
              ))}
            </select>
          </div>
          
          {/* Report Types */}
          <div className="space-y-3">
            <Label>Relatórios para Incluir</Label>
            <div className="space-y-2">
              {reportTypes.map(report => (
                <div key={report.key} className="flex items-start gap-3">
                  <Checkbox
                    id={report.key}
                    checked={exportOptions.reports[report.key]}
                    onCheckedChange={(checked) => handleOptionChange('reports', report.key, checked)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label htmlFor={report.key} className="text-sm font-medium text-gray-900 cursor-pointer">
                      {report.label}
                    </Label>
                    <p className="text-xs text-gray-600">{report.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Additional Options */}
          <div className="space-y-3">
            <Label>Opções Adicionais</Label>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="includeCharts"
                  checked={exportOptions.includeCharts}
                  onCheckedChange={(checked) => handleOptionChange(null, 'includeCharts', checked)}
                />
                <Label htmlFor="includeCharts" className="text-sm cursor-pointer">
                  Incluir gráficos e visualizações
                </Label>
              </div>
              
              <div className="flex items-center gap-2">
                <Checkbox
                  id="includeDetails"
                  checked={exportOptions.includeDetails}
                  onCheckedChange={(checked) => handleOptionChange(null, 'includeDetails', checked)}
                />
                <Label htmlFor="includeDetails" className="text-sm cursor-pointer">
                  Incluir detalhes e notas explicativas
                </Label>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end gap-3 pt-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleExport} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700">
            {loading ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Download size={16} className="mr-2" />
                Exportar Relatório
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExportReportModal;