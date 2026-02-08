import { useState, useEffect } from 'react';
import { Users, PlusCircle, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const SplitExpense = () => {
    const [splitExpenses, setSplitExpenses] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [splitForm, setSplitForm] = useState({
        description: '',
        totalAmount: '',
        shares: [{ userId: '', shareAmount: '' }]
    });
    const { token } = useAuth();

    useEffect(() => {
        if (token) {
            fetchSplitExpenses();
        }
    }, [token]);

    const fetchSplitExpenses = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/splits');
            setSplitExpenses(response.data);
        } catch (error) {
            console.error('Error fetching split expenses:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/api/v1/splits', splitForm);
            setShowModal(false);
            setSplitForm({
                description: '',
                totalAmount: '',
                shares: [{ userId: '', shareAmount: '' }]
            });
            fetchSplitExpenses();
        } catch (error) {
            console.error('Error creating split expense:', error);
        }
    };

    const addShare = () => {
        setSplitForm({
            ...splitForm,
            shares: [...splitForm.shares, { userId: '', shareAmount: '' }]
        });
    };

    const removeShare = (index) => {
        const newShares = splitForm.shares.filter((_, i) => i !== index);
        setSplitForm({ ...splitForm, shares: newShares });
    };

    const updateShare = (index, field, value) => {
        const newShares = [...splitForm.shares];
        newShares[index][field] = value;
        setSplitForm({ ...splitForm, shares: newShares });
    };
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Split Expenses</h2>
                <button 
                    onClick={() => setShowModal(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    <PlusCircle className="h-5 w-5 mr-2" /> New Split
                </button>
            </div>

            <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Who owes you?</h3>
                <ul className="divide-y divide-gray-200">
                    {splitExpenses.length > 0 ? splitExpenses.map((split) => (
                        <li key={split.id} className="py-4 flex justify-between items-center">
                            <div className="flex items-center">
                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold mr-3">
                                    {split.description.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{split.description}</p>
                                    <p className="text-xs text-gray-500">{new Date(split.date).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <span className="text-green-600 font-bold">₹ {split.totalAmount}</span>
                        </li>
                    )) : (
                        <li className="py-4 text-center text-gray-500">
                            No split expenses yet. Create your first split!
                        </li>
                    )}
                </ul>
            </div>

            {/* Split Expense Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900">Create Split Expense</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <input
                                    type="text"
                                    value={splitForm.description}
                                    onChange={(e) => setSplitForm({ ...splitForm, description: e.target.value })}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g., Dinner at restaurant"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Total Amount</label>
                                <input
                                    type="number"
                                    value={splitForm.totalAmount}
                                    onChange={(e) => setSplitForm({ ...splitForm, totalAmount: e.target.value })}
                                    required
                                    min="0"
                                    step="0.01"
                                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Split Between</label>
                                {splitForm.shares.map((share, index) => (
                                    <div key={index} className="flex space-x-2 mb-2">
                                        <input
                                            type="email"
                                            value={share.userId}
                                            onChange={(e) => updateShare(index, 'userId', e.target.value)}
                                            placeholder="Friend's email"
                                            className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        />
                                        <input
                                            type="number"
                                            value={share.shareAmount}
                                            onChange={(e) => updateShare(index, 'shareAmount', e.target.value)}
                                            placeholder="Amount"
                                            className="w-24 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        />
                                        {splitForm.shares.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeShare(index)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <X className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={addShare}
                                    className="text-blue-600 hover:text-blue-800 text-sm"
                                >
                                    + Add another person
                                </button>
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    Create Split
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default SplitExpense;
