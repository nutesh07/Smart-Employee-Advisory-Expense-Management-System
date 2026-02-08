import { useState, useEffect } from 'react';
import { Check, X, Calendar, CreditCard, Shield } from 'lucide-react';
import axios from 'axios';

const SubscriptionManager = ({ userProfile, setMessage, setError }) => {
    const [subscription, setSubscription] = useState(null);
    const [plans, setPlans] = useState({});
    const [loading, setLoading] = useState(true);
    const [upgradeModal, setUpgradeModal] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState('');
    const [billingCycle, setBillingCycle] = useState('MONTHLY');

    useEffect(() => {
        fetchSubscription();
        fetchPlans();
    }, []);

    const fetchSubscription = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/subscription');
            setSubscription(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching subscription:', error);
            setLoading(false);
        }
    };

    const fetchPlans = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/subscription/plans');
            setPlans(response.data);
        } catch (error) {
            console.error('Error fetching plans:', error);
        }
    };

    const handleUpgrade = async (plan) => {
        // Check if a subscribtion reactivation
        if (subscription?.status === 'CANCELLED' && subscription?.plan === plan) {
            try {
                await axios.post('http://localhost:8080/api/v1/subscription/reactivate');
                setMessage('Subscription reactivated successfully!');
                fetchSubscription();
                return;
            } catch (error) {
                setError('Failed to reactivate subscription');
                return;
            }
        }
        
        setSelectedPlan(plan);
        setUpgradeModal(true);
    };

    const processPayment = async () => {
        try {
            const orderResponse = await axios.post('http://localhost:8080/api/v1/subscription/upgrade', {
                plan: selectedPlan,
                billingCycle: billingCycle
            });

            const options = {
                key: orderResponse.data.key,
                amount: orderResponse.data.amount,
                currency: orderResponse.data.currency,
                order_id: orderResponse.data.orderId,
                name: 'SMART App',
                description: `${selectedPlan} Plan Subscription`,
                handler: async function (response) {
                    try {
                        await axios.post('http://localhost:8080/api/v1/subscription/verify-payment', {
                            paymentId: response.razorpay_payment_id,
                            orderId: response.razorpay_order_id,
                            signature: response.razorpay_signature,
                            plan: selectedPlan,
                            billingCycle: billingCycle
                        });
                        setMessage('Subscription upgraded successfully!');
                        setUpgradeModal(false);
                        fetchSubscription();
                    } catch (error) {
                        setError('Payment verification failed');
                    }
                },
                prefill: {
                    name: userProfile.name,
                    email: userProfile.email,
                    contact: userProfile.phone
                },
                theme: {
                    color: '#374151'
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            setError('Failed to initiate payment');
        }
    };

    const cancelSubscription = async () => {
        if (window.confirm('Are you sure you want to cancel your subscription?')) {
            try {
                await axios.post('http://localhost:8080/api/v1/subscription/cancel');
                setMessage('Subscription cancelled successfully');
                fetchSubscription();
            } catch (error) {
                setError('Failed to cancel subscription');
            }
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64 text-gray-600">Loading subscription...</div>;
    }

    const currentPlan = subscription?.plan || 'FREE';

    return (
        <div className="space-y-8">
            {/* Current Subscription */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Current Subscription</h3>
                <div className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="flex items-center mb-2">
                                <Shield className="h-5 w-5 text-gray-600 dark:text-gray-400 mr-2" />
                                <h4 className="text-lg font-medium text-gray-900 dark:text-white">{currentPlan} Plan</h4>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Status: <span className="font-medium">{subscription?.status || 'Active'}</span>
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                ₹{subscription?.amount || 0}
                            </p>
                            {subscription?.billingCycle && (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    per {subscription.billingCycle.toLowerCase()}
                                </p>
                            )}
                        </div>
                    </div>
                    
                    {subscription?.endDate && (
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-4">
                            <Calendar className="h-4 w-4 mr-2" />
                            {subscription.status === 'CANCELLED' 
                                ? `Access ends: ${new Date(subscription.endDate).toLocaleDateString()}`
                                : `Next billing: ${new Date(subscription.endDate).toLocaleDateString()}`
                            }
                        </div>
                    )}

                    {currentPlan !== 'FREE' && subscription?.status === 'ACTIVE' && (
                        <button
                            onClick={cancelSubscription}
                            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 text-sm font-medium"
                        >
                            Cancel Subscription
                        </button>
                    )}
                </div>
            </div>

            {/* Available Plans */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Subscription Plans</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Object.entries(plans).map(([planKey, plan]) => (
                        <div
                            key={planKey}
                            className={`border-2 rounded-lg p-6 relative ${
                                currentPlan === planKey 
                                    ? 'border-gray-900 dark:border-gray-300 bg-gray-50 dark:bg-gray-700' 
                                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500'
                            }`}
                        >
                            {currentPlan === planKey && (
                                <div className="absolute -top-3 left-6">
                                    <span className="bg-gray-900 dark:bg-gray-300 text-white dark:text-gray-900 text-xs px-3 py-1 rounded-full font-medium">
                                        Current Plan
                                    </span>
                                </div>
                            )}
                            
                            <div className="text-center mb-6">
                                <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{plan.name}</h4>
                                <div className="mb-4">
                                    <span className="text-3xl font-bold text-gray-900 dark:text-white">₹{plan.monthlyPrice}</span>
                                    <span className="text-gray-600 dark:text-gray-400">/month</span>
                                </div>
                                {plan.yearlyPrice > 0 && (
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        ₹{plan.yearlyPrice}/year (Save ₹{(plan.monthlyPrice * 12) - plan.yearlyPrice})
                                    </p>
                                )}
                            </div>

                            <div className="space-y-3 mb-8">
                                {plan.features.map((feature, index) => (
                                    <div key={index} className="flex items-start">
                                        <Check className="h-4 w-4 text-gray-600 dark:text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                                        <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="text-center">
                                {currentPlan !== planKey && planKey !== 'FREE' ? (
                                    <button
                                        onClick={() => handleUpgrade(planKey)}
                                        className="w-full bg-gray-900 dark:bg-gray-300 text-white dark:text-gray-900 py-3 px-4 rounded-md hover:bg-gray-800 dark:hover:bg-gray-200 font-medium transition-colors"
                                    >
                                        {subscription?.status === 'CANCELLED' && currentPlan !== 'FREE' ? 'Reactivate' : 'Upgrade to'} {plan.name}
                                    </button>
                                ) : planKey === 'FREE' && currentPlan !== 'FREE' ? (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 py-3">
                                        {subscription?.status === 'CANCELLED' ? 'Will downgrade after current period' : 'Available after current period ends'}
                                    </p>
                                ) : currentPlan === planKey ? (
                                    <div className="py-3">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                            {subscription?.status === 'CANCELLED' ? 'Cancelled - Active until ' + new Date(subscription.endDate).toLocaleDateString() : 'Active Plan'}
                                        </span>
                                    </div>
                                ) : (
                                    <button className="w-full bg-gray-100 dark:bg-gray-600 text-gray-400 dark:text-gray-500 py-3 px-4 rounded-md cursor-not-allowed font-medium">
                                        Current Plan
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Upgrade Modal */}
            {upgradeModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Upgrade to {selectedPlan}
                            </h3>
                            <button
                                onClick={() => setUpgradeModal(false)}
                                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                Select Billing Cycle
                            </label>
                            <div className="space-y-3">
                                <label className="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <input
                                        type="radio"
                                        value="MONTHLY"
                                        checked={billingCycle === 'MONTHLY'}
                                        onChange={(e) => setBillingCycle(e.target.value)}
                                        className="mr-3"
                                    />
                                    <div className="flex-1">
                                        <div className="font-medium text-gray-900 dark:text-white">Monthly</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">₹{plans[selectedPlan]?.monthlyPrice}/month</div>
                                    </div>
                                </label>
                                <label className="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <input
                                        type="radio"
                                        value="YEARLY"
                                        checked={billingCycle === 'YEARLY'}
                                        onChange={(e) => setBillingCycle(e.target.value)}
                                        className="mr-3"
                                    />
                                    <div className="flex-1">
                                        <div className="font-medium text-gray-900 dark:text-white">Yearly</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                            ₹{plans[selectedPlan]?.yearlyPrice}/year
                                            <span className="text-green-600 dark:text-green-400 ml-1">
                                                (Save ₹{(plans[selectedPlan]?.monthlyPrice * 12) - plans[selectedPlan]?.yearlyPrice})
                                            </span>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div className="flex space-x-3">
                            <button
                                onClick={() => setUpgradeModal(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={processPayment}
                                className="flex-1 px-4 py-2 bg-gray-900 dark:bg-gray-300 text-white dark:text-gray-900 rounded-md hover:bg-gray-800 dark:hover:bg-gray-200 font-medium flex items-center justify-center"
                            >
                                <CreditCard className="h-4 w-4 mr-2" />
                                Pay Securely
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubscriptionManager;