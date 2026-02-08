import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Building2, CreditCard, DollarSign, ArrowLeft } from 'lucide-react';
import UserManagement from './UserManagement';
import BankManagement from './BankManagement';
import SubscriptionManagement from './SubscriptionManagement';

const AdminDashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentView, setCurrentView] = useState('dashboard');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/dashboard');
            setDashboardData(response.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
            </div>
        );
    }

    // Render different views based on currentView
    if (currentView === 'users') {
        return (
            <div>
                <button 
                    onClick={() => setCurrentView('dashboard')}
                    className="mb-4 flex items-center text-red-600 hover:text-red-700"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                </button>
                <UserManagement />
            </div>
        );
    }

    if (currentView === 'banks') {
        return (
            <div>
                <button 
                    onClick={() => setCurrentView('dashboard')}
                    className="mb-4 flex items-center text-red-600 hover:text-red-700"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                </button>
                <BankManagement />
            </div>
        );
    }

    if (currentView === 'subscriptions') {
        return (
            <div>
                <button 
                    onClick={() => setCurrentView('dashboard')}
                    className="mb-4 flex items-center text-red-600 hover:text-red-700"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                </button>
                <SubscriptionManagement />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="px-6 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Users</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {dashboardData?.totalUsers || 0}
                                </p>
                            </div>
                            <div className="bg-blue-100 p-3 rounded-xl">
                                <Users className="h-8 w-8 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Banks</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {dashboardData?.totalBanks || 0}
                                </p>
                            </div>
                            <div className="bg-green-100 p-3 rounded-xl">
                                <Building2 className="h-8 w-8 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Active Subscriptions</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {dashboardData?.activeSubscriptions || 0}
                                </p>
                            </div>
                            <div className="bg-purple-100 p-3 rounded-xl">
                                <CreditCard className="h-8 w-8 text-purple-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Monthly Revenue</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    ₹{(dashboardData?.monthlyRevenue || 0).toLocaleString()}
                                </p>
                            </div>
                            <div className="bg-yellow-100 p-3 rounded-xl">
                                <DollarSign className="h-8 w-8 text-yellow-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Management Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <div 
                        onClick={() => setCurrentView('users')}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
                            <Users className="h-8 w-8 text-blue-600" />
                        </div>
                        <p className="text-gray-600 mb-4">Manage users, view profiles, block/unblock accounts</p>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Total Users:</span>
                            <span className="font-medium">{dashboardData?.totalUsers || 0}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Blocked:</span>
                            <span className="font-medium text-red-600">{dashboardData?.blockedUsers || 0}</span>
                        </div>
                    </div>

                    <div 
                        onClick={() => setCurrentView('banks')}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Bank Management</h3>
                            <Building2 className="h-8 w-8 text-green-600" />
                        </div>
                        <p className="text-gray-600 mb-4">Manage bank accounts and their agents</p>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Total Banks:</span>
                            <span className="font-medium">{dashboardData?.totalBanks || 0}</span>
                        </div>
                    </div>

                    <div 
                        onClick={() => setCurrentView('subscriptions')}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Subscriptions</h3>
                            <CreditCard className="h-8 w-8 text-purple-600" />
                        </div>
                        <p className="text-gray-600 mb-4">Monitor and manage user subscriptions</p>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Active:</span>
                            <span className="font-medium">{dashboardData?.activeSubscriptions || 0}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Total:</span>
                            <span className="font-medium">{dashboardData?.totalSubscriptions || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;