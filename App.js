import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Clock, LogIn, LogOut, Calendar, History, RotateCcw, User, Timer } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = React.createContext();

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verify token validity by fetching user sessions
      fetchTodaySessions().then(() => {
        setLoading(false);
      }).catch(() => {
        logout();
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API}/login`, { username, password });
      const { token: newToken, user: userData } = response.data;
      
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Login gagal' 
      };
    }
  };

  const register = async (username, password) => {
    try {
      const response = await axios.post(`${API}/register`, { username, password });
      const { token: newToken, user: userData } = response.data;
      
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.detail || 'Registrasi gagal' 
      };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const fetchTodaySessions = async () => {
    const response = await axios.get(`${API}/today-sessions`);
    return response.data;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      register, 
      logout, 
      loading, 
      fetchTodaySessions 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Components
const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const result = isLogin 
      ? await login(username, password)
      : await register(username, password);

    if (!result.success) {
      setMessage(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto mb-6 w-16 h-16 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
            <User className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-800 mb-2">
            Sistem Absensi Karyawan
          </CardTitle>
          <p className="text-gray-600 text-sm">Silakan masuk atau daftar untuk melanjutkan</p>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <Tabs value={isLogin ? "login" : "register"} onValueChange={(value) => setIsLogin(value === "login")} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 bg-gray-100">
              <TabsTrigger 
                value="login" 
                className="text-base font-medium data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm"
              >
                Masuk
              </TabsTrigger>
              <TabsTrigger 
                value="register" 
                className="text-base font-medium data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm"
              >
                Daftar
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-6 mt-0">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Username</label>
                  <Input
                    type="text"
                    placeholder="Masukkan username Anda"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={loading}
                    className="h-12 text-base border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Password</label>
                  <Input
                    type="password"
                    placeholder="Masukkan password Anda"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="h-12 text-base border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
                {message && (
                  <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-200">
                    {message}
                  </div>
                )}
                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-medium bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500" 
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="loading-spinner mr-2"></div>
                      Memproses...
                    </div>
                  ) : (
                    'Masuk'
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="space-y-6 mt-0">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Username</label>
                  <Input
                    type="text"
                    placeholder="Pilih username unik"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={loading}
                    className="h-12 text-base border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Password</label>
                  <Input
                    type="password"
                    placeholder="Buat password yang kuat"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="h-12 text-base border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
                {message && (
                  <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-200">
                    {message}
                  </div>
                )}
                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-medium bg-green-600 hover:bg-green-700 focus:ring-green-500" 
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="loading-spinner mr-2"></div>
                      Memproses...
                    </div>
                  ) : (
                    'Daftar Sekarang'
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

const Dashboard = () => {
  const { user, logout, fetchTodaySessions } = useAuth();
  const [todayData, setTodayData] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadTodayData = async () => {
    try {
      const data = await fetchTodaySessions();
      setTodayData(data);
    } catch (error) {
      console.error('Error loading today data:', error);
    }
  };

  const handleCheckIn = async () => {
    setLoading(true);
    setMessage('');
    try {
      await axios.post(`${API}/checkin`);
      setMessage('Check-in berhasil!');
      await loadTodayData();
    } catch (error) {
      setMessage(error.response?.data?.detail || 'Check-in gagal');
    }
    setLoading(false);
  };

  const handleCheckOut = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await axios.post(`${API}/checkout`);
      setMessage(`Check-out berhasil! Durasi: ${response.data.duration}`);
      await loadTodayData();
    } catch (error) {
      setMessage(error.response?.data?.detail || 'Check-out gagal');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTodayData();
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}j ${minutes}m ${secs}d`;
  };

  const hasActiveSession = todayData?.sessions?.some(session => session.is_active);
  const todayTotal = todayData?.total_seconds || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Absensi Karyawan</h1>
              <p className="text-sm text-gray-600">Selamat datang, {user?.username}</p>
            </div>
          </div>
          <Button variant="outline" onClick={logout} size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Keluar
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Current Time */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-indigo-600 mb-2">
              {formatTime(currentTime)}
            </div>
            <div className="text-lg text-gray-600">
              {currentTime.toLocaleDateString('id-ID', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </CardContent>
        </Card>

        {/* Check In/Out Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            onClick={handleCheckIn}
            disabled={loading || hasActiveSession}
            size="lg"
            className="h-20 text-lg bg-green-600 hover:bg-green-700"
          >
            <LogIn className="w-6 h-6 mr-3" />
            Masuk
          </Button>
          <Button
            onClick={handleCheckOut}
            disabled={loading || !hasActiveSession}
            size="lg"
            variant="destructive"
            className="h-20 text-lg"
          >
            <LogOut className="w-6 h-6 mr-3" />
            Pulang
          </Button>
        </div>

        {/* Status Message */}
        {message && (
          <Card>
            <CardContent className="p-4">
              <div className={`text-center ${message.includes('gagal') ? 'text-red-600' : 'text-green-600'}`}>
                {message}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Today's Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Timer className="w-5 h-5 mr-2" />
              Ringkasan Hari Ini
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">
                  {formatDuration(todayTotal)}
                </div>
                <div className="text-sm text-gray-600">Total Jam Kerja</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {todayData?.sessions?.filter(s => !s.is_active).length || 0}
                </div>
                <div className="text-sm text-gray-600">Sesi Selesai</div>
              </div>
            </div>

            {/* Status Badge */}
            <div className="text-center">
              <Badge variant={hasActiveSession ? "default" : "secondary"}>
                {hasActiveSession ? "Sedang Bekerja" : "Tidak Aktif"}
              </Badge>
            </div>

            {/* Today's Sessions */}
            {todayData?.sessions && todayData.sessions.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="font-semibold text-sm text-gray-700">Sesi Hari Ini:</h4>
                {todayData.sessions.map((session, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm">
                      <div className="font-medium">
                        {new Date(session.check_in_time).toLocaleTimeString('id-ID')}
                        {session.check_out_time && (
                          <span> - {new Date(session.check_out_time).toLocaleTimeString('id-ID')}</span>
                        )}
                      </div>
                      {session.is_active && <Badge variant="outline" className="mt-1">Aktif</Badge>}
                    </div>
                    <div className="text-sm font-medium">
                      {session.is_active ? 'Sedang berlangsung' : formatDuration(session.duration_seconds)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const SummaryPage = () => {
  const [summaryData, setSummaryData] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const params = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      
      const response = await axios.get(`${API}/summary`, { params });
      setSummaryData(response.data);
    } catch (error) {
      console.error('Error loading summary:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}j ${minutes}m ${secs}d`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Rekap Jam Kerja
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tanggal Mulai</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tanggal Akhir</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={loadSummary} disabled={loading} className="w-full">
                {loading ? 'Memuat...' : 'Tampilkan'}
              </Button>
            </div>
          </div>

          {summaryData && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-indigo-600">
                      {formatDuration(summaryData.total_seconds)}
                    </div>
                    <div className="text-sm text-gray-600">Total Jam Kerja</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {summaryData.total_sessions}
                    </div>
                    <div className="text-sm text-gray-600">Total Sesi</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {Object.keys(summaryData.sessions_by_date || {}).length}
                    </div>
                    <div className="text-sm text-gray-600">Hari Kerja</div>
                  </CardContent>
                </Card>
              </div>

              {/* Daily breakdown */}
              <div className="space-y-2">
                <h4 className="font-semibold">Rincian Harian:</h4>
                {Object.entries(summaryData.sessions_by_date || {}).map(([date, sessions]) => {
                  const dayTotal = sessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);
                  return (
                    <div key={date} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <div className="font-medium">
                          {new Date(date).toLocaleDateString('id-ID', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </div>
                        <div className="font-bold text-indigo-600">
                          {formatDuration(dayTotal)}
                        </div>
                      </div>
                      <div className="space-y-1">
                        {sessions.map((session, idx) => (
                          <div key={idx} className="flex justify-between text-sm text-gray-600">
                            <span>
                              {session.check_in ? new Date(session.check_in).toLocaleTimeString('id-ID') : 'N/A'}
                              {session.check_out && ` - ${new Date(session.check_out).toLocaleTimeString('id-ID')}`}
                            </span>
                            <span>
                              {session.is_active ? 'Aktif' : formatDuration(session.duration_seconds)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/history`);
      setHistory(response.data.history);
    } catch (error) {
      console.error('Error loading history:', error);
    }
    setLoading(false);
  };

  const handleReset = async () => {
    if (!window.confirm('Apakah Anda yakin ingin mereset riwayat? Data lama akan disimpan di history.')) {
      return;
    }

    setResetting(true);
    try {
      await axios.post(`${API}/reset-history`);
      alert('Riwayat berhasil direset!');
      await loadHistory();
    } catch (error) {
      alert('Gagal mereset riwayat');
      console.error('Error resetting history:', error);
    }
    setResetting(false);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}j ${minutes}m ${secs}d`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center">
              <History className="w-5 h-5 mr-2" />
              Riwayat Kerja
            </CardTitle>
            <Button
              onClick={handleReset}
              disabled={resetting}
              variant="destructive"
              size="sm"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              {resetting ? 'Mereset...' : 'Reset'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Memuat riwayat...</div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Belum ada riwayat reset
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((record, index) => (
                <Card key={record.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-medium">
                          Reset #{history.length - index}
                        </div>
                        <div className="text-sm text-gray-600">
                          {new Date(record.reset_date).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      <Badge variant="outline">Arsip</Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="font-semibold text-indigo-600">
                          {formatDuration(record.summary.total_seconds)}
                        </div>
                        <div className="text-gray-600">Total Jam</div>
                      </div>
                      <div>
                        <div className="font-semibold text-green-600">
                          {record.summary.total_sessions}
                        </div>
                        <div className="text-gray-600">Total Sesi</div>
                      </div>
                      <div>
                        <div className="font-semibold text-blue-600">
                          {Object.keys(record.summary.sessions_by_date || {}).length}
                        </div>
                        <div className="text-gray-600">Hari Kerja</div>
                      </div>
                      <div>
                        <div className="font-semibold text-purple-600">
                          {record.summary.period_start} s/d {record.summary.period_end}
                        </div>
                        <div className="text-gray-600">Periode</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const MainApp = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 max-w-md">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="summary">Rekap</TabsTrigger>
              <TabsTrigger value="history">Riwayat</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsContent value="dashboard">
            <Dashboard />
          </TabsContent>
          <TabsContent value="summary">
            <SummaryPage />
          </TabsContent>
          <TabsContent value="history">
            <HistoryPage />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainApp />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;