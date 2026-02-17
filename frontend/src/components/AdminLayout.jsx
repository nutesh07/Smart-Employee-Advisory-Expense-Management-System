import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import clsx from 'clsx';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!user || user.role !== 'ADMIN') {
            navigate('/login');
        }
    }, [user, navigate]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user || user.role !== 'ADMIN') {
        return <div>Loading...</div>;
    }

    const menuItems = [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'User Management', path: '/admin/users' },
        { label: 'Bank Management', path: '/admin/banks' },
        { label: 'Subscriptions', path: '/admin/subscriptions' },
        { label: 'Payments', path: '/admin/payments' },
        { label: 'System Health', path: '/admin/system' },
    ];

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-red-600 text-white shadow-lg">
                <div className="px-3 sm:px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:hidden p-2 rounded-md hover:bg-red-700"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <h1 className="text-lg sm:text-2xl font-bold">Admin Dashboard</h1>
                    </div>
                    <div className="flex items-center space-x-2 sm:space-x-4">
                        <span className="text-sm sm:text-base hidden sm:inline">Welcome, {user.name}</span>
                        <button
                            onClick={handleLogout}
                            className="bg-red-700 hover:bg-red-800 px-3 sm:px-4 py-2 rounded text-sm transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Mobile overlay */}
                {sidebarOpen && (
                    <div 
                        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" 
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
                
                {/* Sidebar */}
                <aside className={clsx(
                    'fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-lg min-h-screen transform transition-transform duration-300 ease-in-out',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                )}>
                    <div className="flex items-center justify-between p-4 lg:hidden border-b">
                        <span className="font-semibold text-gray-900">Menu</span>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                    <nav className="p-4">
                        <ul className="space-y-2">
                            {menuItems.map((item) => (
                                <li key={item.path}>
                                    <button
                                        onClick={() => {
                                            navigate(item.path);
                                            setSidebarOpen(false);
                                        }}
                                        className="w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors text-sm sm:text-base"
                                    >
                                        {item.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </aside>

                <main className="flex-1 p-3 sm:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;