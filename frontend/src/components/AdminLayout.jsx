import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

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

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-red-600 text-white shadow-lg">
                <div className="px-6 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                    <div className="flex items-center space-x-4">
                        <span>Welcome, {user.name}</span>
                        <button
                            onClick={handleLogout}
                            className="bg-red-700 hover:bg-red-800 px-4 py-2 rounded transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex">
                <aside className="w-64 bg-white shadow-lg min-h-screen">
                    <nav className="p-4">
                        <ul className="space-y-2">
                            <li>
                                <button
                                    onClick={() => navigate('/admin/dashboard')}
                                    className="w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors"
                                >
                                    Dashboard
                                </button>
                            </li>
                            <li>
                                <button
                                    onClick={() => navigate('/admin/users')}
                                    className="w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors"
                                >
                                    User Management
                                </button>
                            </li>
                            <li>
                                <button
                                    onClick={() => navigate('/admin/banks')}
                                    className="w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors"
                                >
                                    Bank Management
                                </button>
                            </li>
                            <li>
                                <button
                                    onClick={() => navigate('/admin/subscriptions')}
                                    className="w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors"
                                >
                                    Subscriptions
                                </button>
                            </li>
                            <li>
                                <button
                                    onClick={() => navigate('/admin/payments')}
                                    className="w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors"
                                >
                                    Payments
                                </button>
                            </li>
                            <li>
                                <button
                                    onClick={() => navigate('/admin/system')}
                                    className="w-full text-left px-4 py-2 rounded hover:bg-gray-100 transition-colors"
                                >
                                    System Health
                                </button>
                            </li>
                        </ul>
                    </nav>
                </aside>

                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;