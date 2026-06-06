import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Package, Layers, ShoppingCart, Truck, Users, LogOut, Tags, Hash, FileText, Settings, RefreshCcw, PieChart, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const navItems = [
  { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'SUPPLIER', 'CUSTOMER'] },
  { path: '/shop', name: 'Shop Catalog', icon: Package, roles: ['CUSTOMER'] },
  { path: '/my-orders', name: 'My Orders', icon: Truck, roles: ['CUSTOMER'] },
  { path: '/billing', name: 'Billing POS', icon: ShoppingCart, roles: ['ADMIN'] },
  { path: '/purchases', name: 'Purchase Entry', icon: FileText, roles: ['ADMIN', 'SUPPLIER'] },
  { path: '/inventory', name: 'Inventory', icon: Layers, roles: ['ADMIN'] },
  { path: '/products', name: 'Products Mgmt', icon: Package, roles: ['ADMIN', 'SUPPLIER'] },
  { path: '/categories', name: 'Categories', icon: Tags, roles: ['ADMIN'] },
  { path: '/brands', name: 'Brands', icon: Hash, roles: ['ADMIN'] },
  { path: '/suppliers', name: 'Suppliers', icon: Truck, roles: ['ADMIN'] },
  { path: '/customers', name: 'Customers', icon: Users, roles: ['ADMIN'] },
  { path: '/invoices', name: 'Invoices', icon: FileText, roles: ['ADMIN', 'SUPPLIER', 'CUSTOMER'] },
  { path: '/returns', name: 'Returns', icon: RefreshCcw, roles: ['ADMIN'] },
  { path: '/reports', name: 'Reports', icon: PieChart, roles: ['ADMIN'] },
  { path: '/users', name: 'User Management', icon: ShieldCheck, roles: ['ADMIN'] },
  { path: '/settings', name: 'Settings', icon: Settings, roles: ['ADMIN', 'SUPPLIER', 'CUSTOMER'] },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  
  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(user?.role || 'ADMIN') // Default to ADMIN if role not set during dev, or handle properly
  );

  return (
    <aside className="w-64 bg-dark text-white flex flex-col h-full shadow-lg transition-all duration-300">
      {/* Brand Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-gray-800">
        <div className="w-8 h-8 bg-primary rounded flex items-center justify-center mr-3 font-bold text-lg">
          E
        </div>
        <h2 className="text-xl font-bold tracking-wide">ERP SaaS</h2>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 rounded-md transition-colors duration-200 group ${
                isActive 
                  ? 'bg-primary text-white shadow-md' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 mr-3" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout Area */}
      <div className="p-4 border-t border-gray-800">
        <button 
          onClick={logout}
          className="flex items-center w-full px-4 py-3 text-gray-300 rounded-md hover:bg-danger hover:text-white transition-colors duration-200"
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
