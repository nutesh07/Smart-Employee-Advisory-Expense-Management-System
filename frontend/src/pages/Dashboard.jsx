import { useState, useEffect } from 'react';
import { Calendar, TrendingUp, AlertCircle, DollarSign, Film, Utensils, Send, Plus, X, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import AdminDashboard from './admin/AdminDashboard';
import BankDashboard from './bank/BankDashboard';

const Dashboard = () => {
    const { user } = useAuth();
    
    // Role-based dashboards
    if (user?.role === 'ADMIN') {
        return <AdminDashboard />;
    }
    
    if (user?.role === 'BANK') {
        return <BankDashboard />;
    }
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [expenses, setExpenses] = useState([]);
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [editingExpense, setEditingExpense] = useState(null);
    const [stats, setStats] = useState({
        dailyExpense: 0,
        monthlyTotal: 0,
        remainingBudget: 0,
        monthlyBudget: 50000
    });
    const [expenseForm, setExpenseForm] = useState({
        title: '',
        amount: '',
        category: '',
        description: '',
        expenseDate: new Date().toISOString().split('T')[0]
    });
    const { token } = useAuth();

    const categories = [
        { name: 'Entertainment', icon: Film, color: 'indigo' },
        { name: 'Food & Dining', icon: Utensils, color: 'orange' },
        { name: 'Transfer', icon: Send, color: 'green' },
        { name: 'Other', icon: Plus, color: 'gray' }
    ];

    useEffect(() => {
        if (token) {
            fetchExpenses();
        }
    }, [token]);

    const fetchExpenses = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/expenses');
            setExpenses(response.data);
            calculateStats(response.data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        }
    };

    const createBudgetNotification = async (percentage, budget, spent) => {
        try {
            const message = percentage >= 100 
                ? `Budget exceeded! You've spent ₹${spent.toLocaleString()} out of ₹${budget.toLocaleString()}`
                : `Budget alert! You've used ${percentage.toFixed(1)}% of your monthly budget`;
            
            console.log('Creating budget notification:', message);
            const response = await axios.post('http://localhost:8080/api/v1/notifications', {
                title: percentage >= 100 ? 'Budget Exceeded' : 'Budget Alert',
                message: message,
                type: 'BUDGET_ALERT'
            });
            console.log('Notification created:', response.data);
        } catch (error) {
            console.error('Error creating budget notification:', error);
        }
    };

    const calculateStats = (expenseList) => {
        const today = new Date().toISOString().split('T')[0];
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const monthlyBudget = user?.monthlyBudget || 50000;
        const budgetThreshold = user?.budgetAlertThreshold || 80;

        const dailyExpense = expenseList
            .filter(exp => {
                const expenseDate = new Date(exp.expenseDate).toISOString().split('T')[0];
                return expenseDate === today;
            })
            .reduce((sum, exp) => sum + exp.amount, 0);

        const monthlyTotal = expenseList
            .filter(exp => {
                const expDate = new Date(exp.expenseDate);
                return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
            })
            .reduce((sum, exp) => sum + exp.amount, 0);

        const remainingBudget = monthlyBudget - monthlyTotal;
        const budgetUsedPercentage = (monthlyTotal / monthlyBudget) * 100;

        // Check for budget alerts
        if (user?.budgetAlerts && budgetUsedPercentage >= budgetThreshold) {
            createBudgetNotification(budgetUsedPercentage, monthlyBudget, monthlyTotal);
        }

        setStats({
            dailyExpense,
            monthlyTotal,
            remainingBudget,
            monthlyBudget
        });
    };

    const handleCategoryClick = (category) => {
        setSelectedCategory(category);
        setExpenseForm({ ...expenseForm, category });
        setShowExpenseModal(true);
    };

    const handleExpenseSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingExpense) {
                await axios.put(`http://localhost:8080/api/v1/expenses/${editingExpense.id}`, expenseForm);
            } else {
                await axios.post('http://localhost:8080/api/v1/expenses', expenseForm);
            }
            setShowExpenseModal(false);
            setEditingExpense(null);
            setExpenseForm({
                title: '',
                amount: '',
                category: '',
                description: '',
                expenseDate: new Date().toISOString().split('T')[0]
            });
            await fetchExpenses(); // Wait for expenses to be fetched and stats calculated
        } catch (error) {
            console.error('Error saving expense:', error);
        }
    };

    const handleEditExpense = (expense) => {
        setEditingExpense(expense);
        setExpenseForm({
            title: expense.title,
            amount: expense.amount,
            category: expense.category,
            description: expense.description || '',
            expenseDate: expense.expenseDate
        });
        setShowExpenseModal(true);
    };

    const handleDeleteExpense = async (id) => {
        if (window.confirm('Are you sure you want to delete this expense?')) {
            try {
                await axios.delete(`http://localhost:8080/api/v1/expenses/${id}`);
                fetchExpenses();
            } catch (error) {
                console.error('Error deleting expense:', error);
            }
        }
    };

    const handleInputChange = (e) => {
        setExpenseForm({
            ...expenseForm,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <DollarSign className="h-6 w-6 text-gray-400 dark:text-gray-500" aria-hidden="true" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Daily Expense</dt>
                                    <dd className="text-lg font-medium text-gray-900 dark:text-white">₹ {stats.dailyExpense.toLocaleString()}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <TrendingUp className="h-6 w-6 text-gray-400 dark:text-gray-500" aria-hidden="true" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Monthly Total</dt>
                                    <dd className="text-lg font-medium text-gray-900 dark:text-white">₹ {stats.monthlyTotal.toLocaleString()}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <Calendar className="h-6 w-6 text-gray-400 dark:text-gray-500" aria-hidden="true" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:ring-primary-500 focus:border-primary-500"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <AlertCircle className="h-6 w-6 text-red-400 dark:text-red-500" aria-hidden="true" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-red-800 dark:text-red-300 truncate">Remaining Budget</dt>
                                    <dd className="text-lg font-medium text-red-900 dark:text-red-200">₹ {stats.remainingBudget.toLocaleString()}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Expense Categories */}
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Add Expense</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
                {categories.map((category) => {
                    const IconComponent = category.icon;
                    return (
                        <div 
                            key={category.name}
                            onClick={() => handleCategoryClick(category.name)}
                            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-md cursor-pointer flex flex-col items-center justify-center gap-2 transition-shadow border dark:border-gray-700"
                        >
                            <IconComponent className={`h-8 w-8 text-${category.color}-500`} />
                            <span className="font-medium text-gray-900 dark:text-white">{category.name}</span>
                        </div>
                    );
                })}
            </div>

            {/* Recent Expenses List */}
            <div className="flex flex-col">
                <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        <div className="shadow overflow-hidden border-b border-gray-200 dark:border-gray-700 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Category
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Paid To
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Date
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Amount
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {expenses.length > 0 ? expenses.slice(0, 5).map((expense) => (
                                        <tr key={expense.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                {expense.category}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                {expense.title}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                {expense.expenseDate}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                ₹ {expense.amount.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleEditExpense(expense)}
                                                        className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                                                        title="Edit"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteExpense(expense.id)}
                                                        className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                                No expenses found. Add your first expense!
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Expense Modal */}
            {showExpenseModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800 dark:border-gray-600">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">{editingExpense ? 'Edit' : 'Add'} {selectedCategory} Expense</h3>
                            <button
                                onClick={() => setShowExpenseModal(false)}
                                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <form onSubmit={handleExpenseSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={expenseForm.title}
                                    onChange={handleInputChange}
                                    required
                                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., Lunch at restaurant"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount</label>
                                <input
                                    type="number"
                                    name="amount"
                                    value={expenseForm.amount}
                                    onChange={handleInputChange}
                                    required
                                    min="0"
                                    step="0.01"
                                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                                <input
                                    type="date"
                                    name="expenseDate"
                                    value={expenseForm.expenseDate}
                                    onChange={handleInputChange}
                                    required
                                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description (Optional)</label>
                                <textarea
                                    name="description"
                                    value={expenseForm.description}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="mt-1 block w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Additional details..."
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowExpenseModal(false)}
                                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    {editingExpense ? 'Update Expense' : 'Add Expense'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Dashboard;
