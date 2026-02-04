import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { QrCode, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('contato@decoracaofestas.com');
  const [password, setPassword] = useState('rjkania1543');
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const result = await login(email, password, 'email');
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Erro no login');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleQRLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await login('', '', 'qr');
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Erro no login QR');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <div className="text-white text-2xl font-bold">EN</div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">EstoqueNow</h1>
          <p className="text-gray-600">Sistema completo para gestão de locações</p>
        </div>

        {/* Login Method Selector */}
        <div className="flex rounded-xl bg-white p-1 shadow-sm border">
          <button
            onClick={() => setLoginMethod('qr')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              loginMethod === 'qr'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <QrCode size={16} />
            NOW Code
          </button>
          <button
            onClick={() => setLoginMethod('email')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              loginMethod === 'email'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Mail size={16} />
            E-mail
          </button>
        </div>

        {/* Login Forms */}
        {loginMethod === 'qr' ? (
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-xl">Acesso com NOW Code</CardTitle>
              <CardDescription>
                Acesse a plataforma web com o seu aplicativo
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="w-48 h-48 mx-auto bg-gray-100 rounded-2xl flex items-center justify-center mb-6">
                <div className="w-40 h-40 bg-black/10 rounded-xl flex items-center justify-center">
                  <QrCode size={120} className="text-gray-400" />
                </div>
              </div>
              <Button
                onClick={handleQRLogin}
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="mr-2 animate-spin" />
                    Conectando...
                  </>
                ) : (
                  'Simular Login QR Code'
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-xl">Acessar com e-mail e senha</CardTitle>
              <CardDescription>
                Informe seus dados nos campos abaixo para acessar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    E-mail
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 px-4 rounded-xl border-gray-200 focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="seu@email.com"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Senha
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 px-4 pr-11 rounded-xl border-gray-200 focus:border-indigo-500 focus:ring-indigo-500"
                      placeholder="Digite sua senha"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <a href="#" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                    Esqueceu sua senha?
                  </a>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    <>
                      <Lock size={18} className="mr-2" />
                      Entrar
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="text-center">
              <p className="text-sm text-gray-600">
                Não é registrado?{' '}
                <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium">
                  Crie uma conta
                </a>
              </p>
            </CardFooter>
          </Card>
        )}
        
        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>© 2024 EstoqueNow. Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;