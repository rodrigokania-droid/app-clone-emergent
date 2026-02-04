import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="App">
      <BrowserRouter>
        {!user ? (
          <Routes>
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <div className="flex h-screen bg-gray-50">
            <Sidebar 
              user={user} 
              onLogout={handleLogout}
              collapsed={sidebarCollapsed}
              onToggleCollapse={toggleSidebar}
            />
            <main className={`flex-1 overflow-auto transition-all duration-300 ${
              sidebarCollapsed ? 'ml-0' : 'ml-0'
            }`}>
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
        )}
      </BrowserRouter>
    </div>
  );
}

export default App;