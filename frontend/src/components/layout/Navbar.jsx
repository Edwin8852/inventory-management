import React from 'react';
import { Bell, Search, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
      {/* Search Bar */}
      <div className="flex-1 flex items-center">
        <div className="relative w-96">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </span>
          <input 
            type="text" 
            placeholder="Search products, invoices, or customers..." 
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Right Side Icons */}
      <div className="flex items-center space-x-6">
        {/* Notification Icon */}
        <button className="relative text-gray-500 hover:text-primary transition-colors">
          <Bell className="h-6 w-6" />
          <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-danger ring-2 ring-white"></span>
        </button>

        {/* User Profile Dropdown Placeholder */}
        <div className="relative group">
          <div className="flex items-center space-x-3 border-l border-gray-200 pl-6 cursor-pointer">
            <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center text-white font-bold shadow-sm group-hover:ring-2 group-hover:ring-offset-2 group-hover:ring-secondary transition-all">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-700">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">{user?.email || 'admin@gmail.com'}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors" />
          </div>

          {/* Dropdown Menu */}
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right z-50">
            <div className="px-4 py-2 border-b border-gray-100">
              <p className="text-sm font-medium text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <button 
              onClick={logout}
              className="w-full text-left px-4 py-2 text-sm text-danger hover:bg-red-50 flex items-center transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
