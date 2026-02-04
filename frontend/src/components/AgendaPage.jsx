import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Calendar } from './ui/calendar';
import { Skeleton } from './ui/skeleton';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Truck,
  Package,
  Users,
  MapPin,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { dashboardAPI } from '../services/api';
import { useToast } from '../hooks/use-toast';

const AgendaPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState('day'); // 'day', 'week', 'month'
  const [filterType, setFilterType] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    fetchEvents();
  }, [currentMonth]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const eventsData = await dashboardAPI.getEvents();
      
      // Simular mais eventos para preencher o calendário
      const additionalEvents = [
        {
          id: 'event_1',
          title: 'Entrega - Carlos Mendes',
          date: '2024-12-24',
          time: '09:30',
          type: 'delivery',
          client: 'Carlos Mendes',
          address: 'Rua das Palmeiras, 456 - SP',
          items: ['Mesa Redonda', 'Cadeiras Tiffany'],
          status: 'scheduled'
        },
        {
          id: 'event_2',
          title: 'Devolução - Festa Infantil',
          date: '2024-12-24',
          time: '15:00',
          type: 'return',
          client: 'Ana Silva',
          address: 'Av. Paulista, 1000 - SP',
          items: ['Brinquedos', 'Decoração'],
          status: 'scheduled'
        },
        {
          id: 'event_3',
          title: 'Manutenção - Equipamentos',
          date: '2024-12-25',
          time: '08:00',
          type: 'maintenance',
          description: 'Manutenção preventiva dos equipamentos de som',
          status: 'scheduled'
        }
      ];
      
      setEvents([...eventsData, ...additionalEvents]);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar eventos da agenda",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getEventsForDate = (date) => {
    const dateString = date.toISOString().split('T')[0];
    return events.filter(event => event.date === dateString);
  };

  const getEventsByType = (type) => {
    if (type === 'all') return events;
    return events.filter(event => event.type === type);
  };

  const getEventIcon = (type) => {
    switch(type) {
      case 'delivery':
        return <Truck className="text-blue-600" size={16} />;
      case 'return':
        return <Package className="text-green-600" size={16} />;
      case 'maintenance':
        return <Clock className="text-orange-600" size={16} />;
      case 'meeting':
        return <Users className="text-purple-600" size={16} />;
      default:
        return <CalendarIcon className="text-gray-600" size={16} />;
    }
  };

  const getEventBadgeColor = (type) => {
    switch(type) {
      case 'delivery':
        return 'bg-blue-100 text-blue-800';
      case 'return':
        return 'bg-green-100 text-green-800';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800';
      case 'meeting':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getEventTypeLabel = (type) => {
    const labels = {
      delivery: 'Entrega',
      return: 'Devolução',
      maintenance: 'Manutenção',
      meeting: 'Reunião'
    };
    return labels[type] || type;
  };

  const selectedDateEvents = getEventsForDate(selectedDate);
  const filteredEvents = getEventsByType(filterType);

  const eventTypes = [
    { value: 'all', label: 'Todos' },
    { value: 'delivery', label: 'Entregas' },
    { value: 'return', label: 'Devoluções' },
    { value: 'maintenance', label: 'Manutenção' },
    { value: 'meeting', label: 'Reuniões' }
  ];

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const navigateMonth = (direction) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(currentMonth.getMonth() + direction);
    setCurrentMonth(newMonth);
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2" />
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Agenda</h1>
          <p className="text-gray-600">Gerencie compromissos, entregas e devoluções</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Plus size={18} className="mr-2" />
          Novo Evento
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Calendar Controls */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigateMonth(-1)}
                  >
                    <ChevronLeft size={16} />
                  </Button>
                  <h3 className="text-lg font-semibold">
                    {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                  </h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigateMonth(1)}
                  >
                    <ChevronRight size={16} />
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {eventTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                  <div key={day} className="p-2 text-center text-sm font-medium text-gray-600">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 42 }, (_, i) => {
                  const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
                  const startOfCalendar = new Date(startOfMonth);
                  startOfCalendar.setDate(startOfCalendar.getDate() - startOfCalendar.getDay());
                  
                  const currentDate = new Date(startOfCalendar);
                  currentDate.setDate(currentDate.getDate() + i);
                  
                  const isCurrentMonth = currentDate.getMonth() === currentMonth.getMonth();
                  const isSelected = currentDate.toDateString() === selectedDate.toDateString();
                  const isToday = currentDate.toDateString() === new Date().toDateString();
                  const dayEvents = getEventsForDate(currentDate);
                  
                  return (
                    <button
                      key={i}
                      onClick={() => setSelectedDate(currentDate)}
                      className={`p-2 min-h-[60px] border rounded-lg text-sm transition-all hover:bg-gray-50 ${
                        !isCurrentMonth ? 'text-gray-300' : 'text-gray-900'
                      } ${
                        isSelected ? 'ring-2 ring-indigo-500 bg-indigo-50' : ''
                      } ${
                        isToday ? 'bg-blue-50 font-semibold' : ''
                      }`}
                    >
                      <div className="font-medium">{currentDate.getDate()}</div>
                      {dayEvents.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {dayEvents.slice(0, 2).map(event => (
                            <div 
                              key={event.id}
                              className={`w-2 h-2 rounded-full ${
                                event.type === 'delivery' ? 'bg-blue-500' :
                                event.type === 'return' ? 'bg-green-500' :
                                event.type === 'maintenance' ? 'bg-orange-500' :
                                'bg-purple-500'
                              }`}
                            />
                          ))}
                          {dayEvents.length > 2 && (
                            <div className="text-xs text-gray-500">+{dayEvents.length - 2}</div>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Events Sidebar */}
        <div className="space-y-6">
          {/* Selected Date Events */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon size={20} />
                {selectedDate.toLocaleDateString('pt-BR', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'long' 
                })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDateEvents.length > 0 ? (
                <div className="space-y-3">
                  {selectedDateEvents.map(event => (
                    <div key={event.id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        {getEventIcon(event.type)}
                        <Badge className={getEventBadgeColor(event.type)}>
                          {getEventTypeLabel(event.type)}
                        </Badge>
                        <span className="text-sm text-gray-600">{event.time}</span>
                      </div>
                      
                      <h4 className="font-medium text-gray-900 mb-1">{event.title}</h4>
                      
                      {event.client && (
                        <p className="text-sm text-gray-600">Cliente: {event.client}</p>
                      )}
                      
                      {event.address && (
                        <div className="flex items-start gap-1 text-sm text-gray-600 mt-1">
                          <MapPin size={14} className="mt-0.5" />
                          <span className="line-clamp-2">{event.address}</span>
                        </div>
                      )}
                      
                      {event.items && (
                        <div className="mt-2">
                          <p className="text-xs text-gray-500 mb-1">Itens:</p>
                          <div className="flex flex-wrap gap-1">
                            {event.items.map((item, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {item}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {event.description && (
                        <p className="text-sm text-gray-600 mt-2">{event.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CalendarIcon size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Nenhum evento agendado</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Event Statistics */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Resumo do Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Truck className="text-blue-600" size={20} />
                    <span className="text-sm font-medium">Entregas</span>
                  </div>
                  <span className="font-bold text-blue-600">
                    {filteredEvents.filter(e => e.type === 'delivery').length}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Package className="text-green-600" size={20} />
                    <span className="text-sm font-medium">Devoluções</span>
                  </div>
                  <span className="font-bold text-green-600">
                    {filteredEvents.filter(e => e.type === 'return').length}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="text-orange-600" size={20} />
                    <span className="text-sm font-medium">Manutenção</span>
                  </div>
                  <span className="font-bold text-orange-600">
                    {filteredEvents.filter(e => e.type === 'maintenance').length}
                  </span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total de Eventos</span>
                    <span className="font-bold">{filteredEvents.length}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AgendaPage;