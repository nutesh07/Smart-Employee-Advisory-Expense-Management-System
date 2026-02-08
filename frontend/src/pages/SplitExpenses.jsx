import { useState, useEffect } from 'react';
import { Plus, Users, Bell, Check, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const SplitExpenses = () => {
    const [expenses, setExpenses] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        totalAmount: '',
        splitType: 'EQUAL',
        participants: []
    });
    const { token, logout } = useAuth();

    useEffect(() => {
        if (token) {
            fetchExpenses();
        }
    }, [token]);

    const fetchExpenses = async () => {
        try {
            console.log('Fetching expenses with token:', !!token);
            const response = await axios.get('http://localhost:8080/api/v1/splits');
            console.log('Expenses fetched successfully:', response.data);
            setExpenses(response.data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
            console.error('Fetch error status:', error.response?.status);
        }
    };

    const handleCreateExpense = async (e) => {
        e.preventDefault();
        try {
            console.log('Creating expense with data:', formData);
            
            const response = await axios.post('http://localhost:8080/api/v1/splits', formData);
            console.log('Create response:', response.data);
            
            setShowCreateModal(false);
            resetForm();
            fetchExpenses();
            // Trigger notification refresh
            setTimeout(() => window.location.reload(), 1000);
            alert('Split expense created successfully! Notifications will be sent to all participants.');
        } catch (error) {
            console.error('Error creating expense:', error);
            const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message;
            alert(`Error creating expense: ${errorMsg}`);
        }
    };

    const handleViewDetails = async (expense) => {
        try {
            const response = await axios.get(`http://localhost:8080/api/v1/splits/${expense.id}`);
            setSelectedExpense(response.data);
            setShowDetailsModal(true);
        } catch (error) {
            console.error('Error fetching expense details:', error);
        }
    };

    const handleMarkPaid = async (participantId) => {
        try {
            await axios.post(`http://localhost:8080/api/v1/splits/${selectedExpense.id}/mark-paid`, {
                participantId: participantId
            });
            handleViewDetails({ id: selectedExpense.id });
            // Trigger notification refresh for creator
            setTimeout(() => window.location.reload(), 500);
        } catch (error) {
            console.error('Error marking as paid:', error);
            alert('Error marking payment: ' + (error.response?.data || error.message));
        }
    };

    const handleDeleteSplit = async (expenseId) => {
        if (!window.confirm('Are you sure you want to delete this split? This action cannot be undone.')) {
            return;
        }
        
        try {
            await axios.delete(`http://localhost:8080/api/v1/splits/${expenseId}`);
            setShowDetailsModal(false);
            fetchExpenses();
            alert('Split deleted successfully');
        } catch (error) {
            console.error('Error deleting split:', error);
            alert('Error deleting split: ' + (error.response?.data || error.message));
        }
    };

    const handleSendInvite = async (email) => {
        try {
            await axios.post(`http://localhost:8080/api/v1/splits/${selectedExpense.id}/invite`, {
                email: email
            });
            alert('Invitation sent to ' + email);
        } catch (error) {
            console.error('Error sending invitation:', error);
            alert('Error sending invitation: ' + (error.response?.data || error.message));
        }
    };

    const handlePayNow = async () => {
        try {
            const response = await axios.post(`http://localhost:8080/api/v1/splits/${selectedExpense.id}/pay`);
            const { upiUrl, amount, merchantUpi, note } = response.data;
            
            // Try to open UPI app
            window.location.href = upiUrl;
            
            // Show fallback options
            setTimeout(() => {
                const fallbackMsg = `UPI Payment Details:\n\nAmount: ₹${amount}\nUPI ID: ${merchantUpi}\nNote: ${note}\n\nIf UPI app didn't open, you can manually pay using these details in any UPI app (PhonePe, Paytm, GPay, etc.)`;
                alert(fallbackMsg);
            }, 2000);
            
        } catch (error) {
            console.error('Error initiating payment:', error);
            alert('Error initiating payment: ' + (error.response?.data?.error || error.message));
        }
    };

    const markNotificationRead = async (notificationId) => {
        try {
            await axios.post(`http://localhost:8080/api/v1/notifications/${notificationId}/mark-read`);
            fetchNotifications();
            fetchUnreadCount();
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const addParticipant = () => {
        setFormData({
            ...formData,
            participants: [...formData.participants, { email: '', amount: '' }]
        });
    };

    const updateParticipant = (index, field, value) => {
        const updatedParticipants = [...formData.participants];
        updatedParticipants[index][field] = value;
        setFormData({ ...formData, participants: updatedParticipants });
    };

    const removeParticipant = (index) => {
        const updatedParticipants = formData.participants.filter((_, i) => i !== index);
        setFormData({ ...formData, participants: updatedParticipants });
    };

    const resetForm = () => {
        setFormData({
            title: '',
            totalAmount: '',
            splitType: 'EQUAL',
            participants: []
        });
    };

    const getStatusIcon = (status) => {
        return status === 'COMPLETED' ? 
            <Check className="h-5 w-5 text-green-600" /> : 
            <Clock className="h-5 w-5 text-yellow-600" />;
    };

    const getStatusColor = (status) => {
        return status === 'COMPLETED' ? 'text-green-600' : 'text-yellow-600';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Split Expenses</h2>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Split
                </button>
            </div>

            {/* Expenses List */}
            <div className="space-y-4">
                {expenses.length > 0 ? expenses.map((expense) => (
                    <div
                        key={expense.id}
                        className="bg-white p-4 rounded-lg shadow border hover:shadow-md cursor-pointer transition-shadow"
                        onClick={() => handleViewDetails(expense)}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <div className="flex items-center space-x-3">
                                    {getStatusIcon(expense.status)}
                                    <div>
                                        <h3 className="font-medium text-gray-900">{expense.title}</h3>
                                        <p className="text-sm text-gray-500">
                                            {expense.isCreator ? 'You paid' : `${expense.creatorName} paid`} ₹{expense.totalAmount.toLocaleString()}
                                        </p>
                                        {!expense.isCreator && expense.myShare && (
                                            <p className="text-sm font-medium text-blue-600">
                                                Your share: ₹{expense.myShare.toLocaleString()} 
                                                <span className={`ml-2 ${getStatusColor(expense.myPaymentStatus)}`}>
                                                    ({expense.myPaymentStatus})
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <span className={`px-2 py-1 text-xs rounded-full ${expense.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {expense.status}
                                </span>
                                <ArrowRight className="h-4 w-4 text-gray-400" />
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-12">
                        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No split expenses yet. Create your first split!</p>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900">Create Split Expense</h3>
                            <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600">×</button>
                        </div>
                        <form onSubmit={handleCreateExpense} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                                    placeholder="Dinner at restaurant"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Total Amount</label>
                                <input
                                    type="number"
                                    value={formData.totalAmount}
                                    onChange={(e) => setFormData({...formData, totalAmount: e.target.value})}
                                    required
                                    min="0"
                                    step="0.01"
                                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Split Type</label>
                                <select
                                    value={formData.splitType}
                                    onChange={(e) => setFormData({...formData, splitType: e.target.value})}
                                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                                >
                                    <option value="EQUAL">Equal Split</option>
                                    <option value="EXACT">Exact Amount</option>
                                </select>
                            </div>
                            
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-sm font-medium text-gray-700">Participants</label>
                                    <button type="button" onClick={addParticipant} className="text-blue-600 hover:text-blue-800 text-sm">
                                        + Add Participant
                                    </button>
                                </div>
                                <div className="text-xs text-gray-500 mb-2">
                                    Add participants by email. If they're not registered, they'll be notified when they join the app.
                                </div>
                                {formData.participants.map((participant, index) => (
                                    <div key={index} className="flex space-x-2 mb-2">
                                        <input
                                            type="email"
                                            placeholder="Participant Email"
                                            value={participant.email}
                                            onChange={(e) => updateParticipant(index, 'email', e.target.value)}
                                            className="flex-1 border border-gray-300 rounded-md px-2 py-1 text-sm"
                                            required
                                        />
                                        {formData.splitType === 'EXACT' && (
                                            <input
                                                type="number"
                                                placeholder="Amount"
                                                value={participant.amount}
                                                onChange={(e) => updateParticipant(index, 'amount', e.target.value)}
                                                className="w-24 border border-gray-300 rounded-md px-2 py-1 text-sm"
                                                required
                                            />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeParticipant(index)}
                                            className="text-red-600 hover:text-red-800 text-sm px-2"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="flex justify-end space-x-3">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                                    Cancel
                                </button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700">
                                    Create Split
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Details Modal */}
            {showDetailsModal && selectedExpense && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-10 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900">{selectedExpense.title}</h3>
                            <div className="flex items-center space-x-2">
                                {selectedExpense.isCreator && (
                                    <button
                                        onClick={() => handleDeleteSplit(selectedExpense.id)}
                                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                                    >
                                        Delete Split
                                    </button>
                                )}
                                <button onClick={() => setShowDetailsModal(false)} className="text-gray-400 hover:text-gray-600">×</button>
                            </div>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-gray-600">Total Amount</span>
                                    <span className="font-medium">₹{selectedExpense.totalAmount?.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-gray-600">Paid by</span>
                                    <span className="font-medium">{selectedExpense.creatorName}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Status</span>
                                    <span className={`px-2 py-1 text-xs rounded-full ${selectedExpense.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {selectedExpense.status}
                                    </span>
                                </div>
                            </div>
                            
                            <div>
                                <h4 className="font-medium text-gray-900 mb-3">Participants</h4>
                                <div className="space-y-2">
                                    {selectedExpense.participants?.map((participant) => (
                                        <div key={participant.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div>
                                                <p className="font-medium">{participant.userName}</p>
                                                <p className="text-sm text-gray-500">Share: ₹{participant.shareAmount?.toLocaleString()}</p>
                                                <p className="text-xs text-gray-400">{participant.userEmail}</p>
                                                {!participant.isRegistered && (
                                                    <p className="text-xs text-orange-500">Not registered yet</p>
                                                )}
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                {participant.paymentStatus === 'PAID' ? (
                                                    <span className="flex items-center text-green-600">
                                                        <Check className="h-4 w-4 mr-1" />
                                                        Paid
                                                    </span>
                                                ) : participant.paymentStatus === 'PENDING_REGISTRATION' ? (
                                                    <>
                                                        <span className="text-orange-600 text-sm">Pending Registration</span>
                                                        {selectedExpense.isCreator && (
                                                            <button
                                                                onClick={() => handleSendInvite(participant.userEmail)}
                                                                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                                                            >
                                                                Send Invite
                                                            </button>
                                                        )}
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="text-yellow-600 text-sm">Pending</span>
                                                        {selectedExpense.isCreator && (
                                                            <button
                                                                onClick={() => handleMarkPaid(participant.id)}
                                                                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                                                            >
                                                                Mark Paid
                                                            </button>
                                                        )}
                                                        {participant.isCurrentUser && (
                                                            <button
                                                                onClick={handlePayNow}
                                                                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                                                            >
                                                                Pay Now
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SplitExpenses;