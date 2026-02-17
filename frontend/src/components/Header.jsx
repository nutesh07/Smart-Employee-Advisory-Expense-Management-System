import { Bell, User, LogOut, Settings, ChevronDown, Sun, Moon, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';

const Header = ({ onMenuClick }) => {
    const { logout, token, user } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    useEffect(() => {
        if (token) {
            fetchNotifications();
            fetchUnreadCount();

            // notifications pulling
            const interval = setInterval(() => {
                fetchUnreadCount();
                if (showNotifications) {
                    fetchNotifications();
                }
            }, 3000);

            return () => clearInterval(interval);
        }
    }, [token, showNotifications]);

    const fetchUnreadCount = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/notifications/unread-count');
            const newCount = response.data.unreadCount;
            // update the state if count is different
            setUnreadCount(newCount);
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const fetchNotifications = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const markNotificationRead = async (notificationId) => {
        try {
            await axios.post(`http://localhost:8080/api/v1/notifications/${notificationId}/mark-read`);
            // Immediately update local state
            setNotifications(prev => prev.map(n =>
                n.id === notificationId ? { ...n, isRead: true } : n
            ));
            // Fetch fresh count from server
            setTimeout(() => fetchUnreadCount(), 100);
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center gap-3">
                        {/* Hamburger menu for mobile */}
                        <button
                            onClick={onMenuClick}
                            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        
                        <div className="flex-shrink-0">
                            <div className="flex items-center space-x-2 sm:space-x-3">
                                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-sm">S</span>
                                </div>
                                <div className="hidden sm:block">
                                    <p className="text-base sm:text-lg font-medium text-gray-900 dark:text-white">
                                        Hello, {user?.bankName || user?.name || 'User'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 sm:space-x-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-gray-400 dark:text-gray-300 hover:text-gray-500 dark:hover:text-gray-100 focus:outline-none"
                            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                        >
                            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>
                        <div className="relative">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="relative p-1 rounded-full text-gray-400 dark:text-gray-300 hover:text-gray-500 dark:hover:text-gray-100 focus:outline-none"
                            >
                                <span className="sr-only">View notifications</span>
                                <Bell className="h-6 w-6" aria-hidden="true" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {/* Notifications Dropdown */}
                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-700 rounded-md shadow-lg z-50 border dark:border-gray-600">
                                    <div className="p-4 border-b dark:border-gray-600">
                                        <h3 className="font-medium text-gray-900 dark:text-white">Notifications</h3>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {notifications.length > 0 ? notifications.slice(0, 5).map((notification) => (
                                            <div
                                                key={notification.id}
                                                className={`p-3 border-b dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer ${!notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                                                onClick={() => markNotificationRead(notification.id)}
                                            >
                                                <p className="font-medium text-sm text-gray-900 dark:text-white">{notification.title}</p>
                                                <p className="text-xs text-gray-600 dark:text-gray-300">{notification.message}</p>
                                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                                    {new Date(notification.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        )) : (
                                            <div className="p-4 text-center text-gray-500 dark:text-gray-400">No notifications</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <button
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
                            >
                                <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 overflow-hidden">
                                    {user?.profilePhoto ? (
                                        <img
                                            src={`http://localhost:8080${user.profilePhoto}`}
                                            alt="Profile"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <User className="h-5 w-5" />
                                    )}
                                </div>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:inline">
                                    {user?.name || 'User'}
                                </span>
                                <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                            </button>

                            {/* Profile Dropdown */}
                            {showProfileMenu && (
                                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-50 border dark:border-gray-600">
                                    <div className="py-1">
                                        <button
                                            onClick={() => {
                                                navigate('/settings');
                                                setShowProfileMenu(false);
                                            }}
                                            className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 w-full text-left"
                                        >
                                            <User className="h-4 w-4 mr-2" />
                                            Profile
                                        </button>
                                        <button
                                            onClick={() => {
                                                navigate('/settings');
                                                setShowProfileMenu(false);
                                            }}
                                            className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 w-full text-left"
                                        >
                                            <Settings className="h-4 w-4 mr-2" />
                                            Settings
                                        </button>
                                        <hr className="my-1 border-gray-200 dark:border-gray-600" />
                                        <button
                                            onClick={() => {
                                                handleLogout();
                                                setShowProfileMenu(false);
                                            }}
                                            className="flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-600 w-full text-left"
                                        >
                                            <LogOut className="h-4 w-4 mr-2" />
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
