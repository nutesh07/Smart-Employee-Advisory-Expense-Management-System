import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wallet, PiggyBank, Receipt, Building2, Users, FileText, Settings, HelpCircle, X } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = ({ isOpen, onClose }) => {
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { name: 'Advisory', icon: PiggyBank, path: '/advisory' },
        { name: 'Banking', icon: Building2, path: '/banking' },
        { name: 'Split Expense', icon: Users, path: '/splits' },
        { name: 'Digital Locker', icon: FileText, path: '/locker' },
        { name: 'Contact Us', icon: HelpCircle, path: '/contact' },
        { name: 'Settings', icon: Settings, path: '/settings' },
    ];

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" 
                    onClick={onClose}
                />
            )}
            
            {/* Sidebar */}
            <div className={clsx(
                'fixed lg:static inset-y-0 left-0 z-50 flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out',
                isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            )}>
                {/* Mobile close button */}
                <div className="flex items-center justify-between h-16 border-b border-gray-200 dark:border-gray-700 px-4">
                    <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">SMART</span>
                    <button 
                        onClick={onClose}
                        className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto py-4">
                    <nav className="space-y-1 px-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.name}
                                to={item.path}
                                onClick={onClose}
                                className={clsx(
                                    location.pathname === item.path
                                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white',
                                    'group flex items-center px-2 py-2 text-sm font-medium rounded-md'
                                )}
                            >
                                <item.icon
                                    className={clsx(
                                        location.pathname === item.path 
                                            ? 'text-primary-700 dark:text-primary-300' 
                                            : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-300',
                                        'mr-3 flex-shrink-0 h-6 w-6'
                                    )}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </Link>
                        ))}
                    </nav>
                </div>
                <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700 p-4">
                    <div className="text-center">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            © 2026 SMART App. All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
