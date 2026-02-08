import { useState, useEffect } from 'react';
import axios from 'axios';

const SubscriptionManagement = () => {
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    const fetchSubscriptions = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/subscriptions');
            setSubscriptions(response.data);
        } catch (error) {
            console.error('Error fetching subscriptions:', error);
        } finally {
            setLoading(false);
        }
    };

    const cancelSubscription = async (subscriptionId) => {
        if (window.confirm('Are you sure you want to cancel this subscription?')) {
            try {
                await axios.put(`http://localhost:8080/api/admin/subscriptions/${subscriptionId}/cancel`);
                fetchSubscriptions(); // Refresh the list
            } catch (error) {
                console.error('Error cancelling subscription:', error);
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
            <h1 className="text-3xl font-bold text-gray-800">Subscription Management</h1>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                User
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Plan
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Billing
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Dates
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {subscriptions.map((subscription) => (
                            <tr key={subscription.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div>
                                        <div className="text-sm font-medium text-gray-900">{subscription.userName}</div>
                                        <div className="text-sm text-gray-500">{subscription.userEmail}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        subscription.plan === 'GOLD' ? 'bg-yellow-100 text-yellow-800' :
                                        subscription.plan === 'SILVER' ? 'bg-gray-100 text-gray-800' :
                                        'bg-green-100 text-green-800'
                                    }`}>
                                        {subscription.plan}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        subscription.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                                        subscription.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                        subscription.status === 'EXPIRED' ? 'bg-gray-100 text-gray-800' :
                                        'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {subscription.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div>
                                        <div className="text-sm text-gray-900">₹{subscription.amount || 0}</div>
                                        <div className="text-sm text-gray-500">{subscription.billingCycle}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div>
                                        <div className="text-sm text-gray-900">Start: {formatDate(subscription.startDate)}</div>
                                        <div className="text-sm text-gray-500">End: {formatDate(subscription.endDate)}</div>
                                        <div className="text-sm text-gray-500">Next: {formatDate(subscription.nextBillingDate)}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    {subscription.status === 'ACTIVE' && (
                                        <button
                                            onClick={() => cancelSubscription(subscription.id)}
                                            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {subscriptions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    No subscriptions found.
                </div>
            )}
        </div>
    );
};

export default SubscriptionManagement;