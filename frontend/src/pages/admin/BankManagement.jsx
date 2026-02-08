import { useState, useEffect } from 'react';
import axios from 'axios';

const BankManagement = () => {
    const [banks, setBanks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBanks();
    }, []);

    const fetchBanks = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/banks');
            setBanks(response.data);
        } catch (error) {
            console.error('Error fetching banks:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleBankStatus = async (bankId) => {
        try {
            await axios.put(`http://localhost:8080/api/admin/banks/${bankId}/status`);
            fetchBanks(); // Refresh the list
        } catch (error) {
            console.error('Error toggling bank status:', error);
        }
    };

    const deleteBank = async (bankId) => {
        if (window.confirm('Are you sure you want to delete this bank? This will also remove all associated agents.')) {
            try {
                await axios.delete(`http://localhost:8080/api/admin/banks/${bankId}`);
                fetchBanks(); // Refresh the list
            } catch (error) {
                console.error('Error deleting bank:', error);
            }
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64">Loading...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Bank Management</h1>
                <div className="text-sm text-gray-600">
                    Total Banks: {banks.length}
                </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Bank Details
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Contact Info
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Agents
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Registered
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {banks.map((bank) => (
                            <tr key={bank.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div>
                                        <div className="text-sm font-medium text-gray-900">{bank.bankName}</div>
                                        <div className="text-sm text-gray-500">IFSC: {bank.ifscCode}</div>
                                        <div className="text-sm text-gray-500">Contact: {bank.name}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div>
                                        <div className="text-sm text-gray-900">{bank.email}</div>
                                        <div className="text-sm text-gray-500">{bank.phone}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {bank.agentCount} agents
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        bank.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                        {bank.enabled ? 'Active' : 'Disabled'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(bank.createdAt)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button
                                        onClick={() => toggleBankStatus(bank.id)}
                                        className={`px-3 py-1 rounded text-white ${
                                            bank.enabled ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                                        } transition-colors`}
                                    >
                                        {bank.enabled ? 'Disable' : 'Enable'}
                                    </button>
                                    <button
                                        onClick={() => deleteBank(bank.id)}
                                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {banks.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    No banks found.
                </div>
            )}

            {/* Bank Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Active Banks</h3>
                    <p className="text-3xl font-bold text-green-600">
                        {banks.filter(bank => bank.enabled).length}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Disabled Banks</h3>
                    <p className="text-3xl font-bold text-red-600">
                        {banks.filter(bank => !bank.enabled).length}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Total Agents</h3>
                    <p className="text-3xl font-bold text-blue-600">
                        {banks.reduce((total, bank) => total + bank.agentCount, 0)}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BankManagement;