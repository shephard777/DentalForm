
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  FileClock, 
  CreditCard, 
  FolderOpen, 
  User, 
  LogOut,
  PlusCircle
} from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

interface SidebarProps {
  className?: string;
  mobile?: boolean;
  closeSidebar?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ className, mobile, closeSidebar }) => {
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Appointments', icon: Calendar, path: '/appointments' },
    { name: 'Medical History', icon: FileClock, path: '/history' },
    { name: 'Billing', icon: CreditCard, path: '/billing' },
    { name: 'Documents', icon: FolderOpen, path: '/documents' },
    { name: 'Profile', icon: User, path: '/profile' },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const navItemClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive 
      ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
      : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
    }`;

  return (
    <div className={`w-64 bg-white flex flex-col h-full border-r border-slate-200 ${className}`}>
      {!mobile && (
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
              D
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">DentalFlow</span>
          </div>
        </div>
      )}

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink 
            key={item.path} 
            to={item.path} 
            className={navItemClass}
            onClick={closeSidebar}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-left text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
        >
          <LogOut size={20} />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
