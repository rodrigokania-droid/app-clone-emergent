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
          <Route path="/estoque" element={<EstoquePage />} />
          <Route path="/disponibilidade" element={<DisponibilidadePage />} />
          <Route path="/pedidos" element={<PedidosPage />} />
          <Route path="/clientes" element={<ClientesPage />} />
          <Route path="/logistica" element={<LogisticaPage />} />
          <Route path="/financeiro" element={<FinanceiroPage />} />
          <Route path="/agenda" element={<AgendaPage />} />
          <Route path="/relatorios" element={<RelatoriosPage />} />
          <Route path="/catalogo" element={<CatalogoPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
      <Toaster />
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