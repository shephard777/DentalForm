import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Patient } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Appointments from './pages/Appointments';
import MedicalHistory from './pages/MedicalHistory';
import Billing from './pages/Billing';
import Documents from './pages/Documents';
import Profile from './pages/Profile';

// Components
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import { User as UserIcon, Menu, X, Bell } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  patientData: Patient | null;
  loading: boolean;
  refreshPatientData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  patientData: null,
  loading: true,
  refreshPatientData: async () => {}
});

export const useAuth = () => useContext(AuthContext);

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" />;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      
      {/* Desktop Sidebar */}
      <Sidebar className="hidden lg:flex" />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8 shrink-0">
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600"
            >
              <Menu size={24} />
            </button>

            <h1 className="text-xl font-bold text-blue-700 lg:hidden">
              DentalFlow
            </h1>

            <div className="hidden lg:block text-sm text-slate-500">
              Welcome back to your patient portal
            </div>
          </div>
          
          <div className="flex items-center gap-2">

            {/* Notifications */}
            <button className="p-2 hover:bg-slate-100 rounded-full text-slate-600 relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* Profile + Logout */}
            <div className="flex items-center gap-2">
              <Link 
                to="/profile" 
                className="flex items-center gap-2 hover:bg-slate-100 p-1 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 overflow-hidden">
                  <UserIcon size={18} />
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="text-sm text-red-500 hover:bg-red-50 px-3 py-1 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>

          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 pb-24 lg:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <MobileNav className="lg:hidden" />
      </div>

      {/* Mobile Drawer Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-64 bg-white z-50 lg:hidden transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <div className="flex items-center justify-between p-4 border-b">
          <span className="font-bold text-xl text-blue-700">DentalFlow</span>
          <button 
            onClick={() => setIsSidebarOpen(false)} 
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        <Sidebar mobile closeSidebar={() => setIsSidebarOpen(false)} />
      </div>

    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [patientData, setPatientData] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPatientData = async (uid: string) => {
    try {
      const q = doc(db, 'patients', uid);
      const snap = await getDoc(q);

      if (snap.exists()) {
        setPatientData({ id: snap.id, ...snap.data() } as Patient);
      }
    } catch (err) {
      console.error("Error fetching patient profile:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        await fetchPatientData(currentUser.uid);
      } else {
        setPatientData(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const refreshPatientData = async () => {
    if (user) await fetchPatientData(user.uid);
  };

  return (
    <AuthContext.Provider value={{ user, patientData, loading, refreshPatientData }}>
      <HashRouter>
        <Routes>

          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

          <Route path="/" element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          } />

          <Route path="/appointments" element={
            <PrivateRoute>
              <Layout>
                <Appointments />
              </Layout>
            </PrivateRoute>
          } />

          <Route path="/history" element={
            <PrivateRoute>
              <Layout>
                <MedicalHistory />
              </Layout>
            </PrivateRoute>
          } />

          <Route path="/billing" element={
            <PrivateRoute>
              <Layout>
                <Billing />
              </Layout>
            </PrivateRoute>
          } />

          <Route path="/documents" element={
            <PrivateRoute>
              <Layout>
                <Documents />
              </Layout>
            </PrivateRoute>
          } />

          <Route path="/profile" element={
            <PrivateRoute>
              <Layout>
                <Profile />
              </Layout>
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />

        </Routes>
      </HashRouter>
    </AuthContext.Provider>
  );
};

export default App;
