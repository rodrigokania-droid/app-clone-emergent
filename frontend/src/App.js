import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import EstoquePage from './components/EstoquePage';
import DisponibilidadePage from './components/DisponibilidadePage';
import PedidosPage from './components/PedidosPage';
import ClientesPage from './components/ClientesPage';
import LogisticaPage from './components/LogisticaPage';
import FinanceiroPage from './components/FinanceiroPage';
import AgendaPage from './components/AgendaPage';
import RelatoriosPage from './components/RelatoriosPage';
import CatalogoPage from './components/CatalogoPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from './components/ui/toaster';
import './App.css';

const AppContent = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, logout } = useAuth();

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        user={user} 
        onLogout={logout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
      />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/estoque" element={<div className="p-6"><h1 className="text-2xl font-bold">Estoque - Em desenvolvimento</h1></div>} />
          <Route path="/disponibilidade" element={<div className="p-6"><h1 className="text-2xl font-bold">Disponibilidade - Em desenvolvimento</h1></div>} />
          <Route path="/pedidos" element={<div className="p-6"><h1 className="text-2xl font-bold">Pedidos - Em desenvolvimento</h1></div>} />
          <Route path="/clientes" element={<div className="p-6"><h1 className="text-2xl font-bold">Clientes - Em desenvolvimento</h1></div>} />
          <Route path="/logistica" element={<div className="p-6"><h1 className="text-2xl font-bold">Logística - Em desenvolvimento</h1></div>} />
          <Route path="/financeiro" element={<div className="p-6"><h1 className="text-2xl font-bold">Financeiro - Em desenvolvimento</h1></div>} />
          <Route path="/agenda" element={<div className="p-6"><h1 className="text-2xl font-bold">Agenda - Em desenvolvimento</h1></div>} />
          <Route path="/relatorios" element={<div className="p-6"><h1 className="text-2xl font-bold">Relatórios - Em desenvolvimento</h1></div>} />
          <Route path="/catalogo" element={<div className="p-6"><h1 className="text-2xl font-bold">Catálogo - Em desenvolvimento</h1></div>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;