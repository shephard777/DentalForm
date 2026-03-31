
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, CreditCard, User } from 'lucide-react';

const MobileNav: React.FC<{ className?: string }> = ({ className }) => {
  const items = [
    { icon: LayoutDashboard, path: '/', label: 'Home' },
    { icon: Calendar, path: '/appointments', label: 'Book' },
    { icon: CreditCard, path: '/billing', label: 'Billing' },
    { icon: User, path: '/profile', label: 'Profile' },
  ];

  return (
    <div className={`fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around h-16 px-2 z-50 ${className}`}>
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => 
            `flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-colors ${
              isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`
          }
        >
          <item.icon size={22} strokeWidth={2.5} />
          <span className="text-[10px] font-semibold">{item.label}</span>
        </NavLink>
      ))}
    </div>
  );
};

export default MobileNav;
