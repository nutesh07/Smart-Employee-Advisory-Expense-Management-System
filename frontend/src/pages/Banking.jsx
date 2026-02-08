import { useState, useEffect } from 'react';
import { Building2, Phone, Star, Mail, ExternalLink, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Banking = () => {
    const [bankAgents, setBankAgents] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [showRecommendations, setShowRecommendations] = useState(false);
    const [formData, setFormData] = useState({
        salary: '',
        accountType: 'Salary',
        zeroBalance: false
    });
    const { token } = useAuth();

    useEffect(() => {
        if (token) {
            fetchBankAgents();
        }
    }, [token]);

    const fetchBankAgents = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/bank-agents');
            setBankAgents(response.data);
        } catch (error) {
            console.error('Error fetching bank agents:', error);
        }
    };

    const getRecommendations = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:8080/api/v1/bank-recommendations', formData);
            setRecommendations(response.data);
            setShowRecommendations(true);
        } catch (error) {
            console.error('Error getting recommendations:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const getBankApplicationLink = (bankName) => {
        const links = {
            'HDFC Bank': 'https://www.hdfcbank.com/personal/save/accounts/salary-accounts',
            'State Bank of India': 'https://www.onlinesbi.sbi/sbicollect/icollecthome.htm',
            'ICICI Bank': 'https://www.icicibank.com/personal-banking/accounts/savings-account',
            'Axis Bank': 'https://www.axisbank.com/retail/accounts/savings-account',
            'Kotak Mahindra Bank': 'https://www.kotak.com/en/personal-banking/accounts/savings-account.html'
        };
        return links[bankName] || '#';
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        for (let i = 0; i < fullStars; i++) {
            stars.push(<Star key={i} className="h-4 w-4 fill-current text-yellow-500" />);
        }
        return stars;
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Banking Advisory</h2>

            {/* Recommendation Form */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Get Bank Recommendations</h3>
                <form onSubmit={getRecommendations} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Monthly Salary</label>
                        <input
                            type="number"
                            name="salary"
                            value={formData.salary}
                            onChange={handleInputChange}
                            required
                            min="0"
                            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter your salary"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account Type</label>
                        <select
                            name="accountType"
                            value={formData.accountType}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="Salary">Salary Account</option>
                            <option value="Savings">Savings Account</option>
                        </select>
                    </div>
                    <div className="flex items-end">
                        <div className="flex items-center mr-4">
                            <input
                                type="checkbox"
                                name="zeroBalance"
                                checked={formData.zeroBalance}
                                onChange={handleInputChange}
                                className="mr-2"
                            />
                            <label className="text-sm text-gray-700 dark:text-gray-300">Zero Balance</label>
                        </div>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
                        >
                            <Search className="h-4 w-4 mr-2" />
                            Get Recommendations
                        </button>
                    </div>
                </form>
            </div>

            {/* Recommendations */}
            {showRecommendations && (
                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Recommended Banks</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {recommendations.map((bank, index) => (
                            <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border-l-4 border-blue-500 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center">
                                        <Building2 className="h-8 w-8 text-blue-600 dark:text-blue-400 mr-3" />
                                        <h4 className="text-lg font-bold text-gray-900 dark:text-white">{bank.bankName}</h4>
                                    </div>
                                </div>
                                <div className="space-y-3 mb-4">
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-600 dark:text-gray-400">Account Type</span>
                                        <span className="font-medium text-gray-900 dark:text-white">{bank.accountType}</span>
                                    </div>
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-600 dark:text-gray-400">Min. Balance</span>
                                        <span className={`font-medium ${bank.minBalance === 0 ? 'text-green-500' : 'text-red-500'}`}>
                                            ₹ {bank.minBalance.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-600 dark:text-gray-400">Interest Rate</span>
                                        <span className="font-medium text-green-500">{bank.interestRate}</span>
                                    </div>
                                    <div className="border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-600 dark:text-gray-400 block mb-1">Facilities</span>
                                        <div className="flex flex-wrap gap-1">
                                            {bank.facilities.map((facility, idx) => (
                                                <span key={idx} className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 text-xs rounded">
                                                    {facility}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-600 dark:text-gray-400 block mb-1">Required Documents</span>
                                        <div className="flex flex-wrap gap-1">
                                            {bank.documents.map((doc, idx) => (
                                                <span key={idx} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 text-xs rounded">
                                                    {doc}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                {bank.agent && (
                                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                                        <h5 className="font-medium text-gray-900 dark:text-white mb-2">Contact Agent</h5>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{bank.agent.name} - {bank.agent.bankName}</p>
                                        <div className="flex space-x-2">
                                            <a
                                                href={`tel:${bank.agent.contactNumber}`}
                                                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 flex items-center"
                                            >
                                                <Phone className="h-3 w-3 mr-1" /> Call Agent
                                            </a>
                                            <a
                                                href={`mailto:${bank.agent.email}?subject=Bank Account Opening Inquiry&body=Hi ${bank.agent.name}, I am interested in opening a ${bank.accountType} with ${bank.bankName}. Please provide me with more details.`}
                                                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 flex items-center"
                                            >
                                                <Mail className="h-3 w-3 mr-1" /> Email Agent
                                            </a>
                                            <a
                                                href={getBankApplicationLink(bank.bankName)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700 flex items-center"
                                            >
                                                <ExternalLink className="h-3 w-3 mr-1" /> Apply Now
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Certified Agents */}
            <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Certified Agents</h3>
                <div className="shadow overflow-hidden border-b border-gray-200 dark:border-gray-700 sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Agent Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bank</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Expertise</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Rating</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Contact</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {bankAgents.length > 0 ? bankAgents.map((agent) => (
                                <tr key={agent.id}>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">{agent.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400">{agent.bankName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400">{agent.specialization}</td>
                                    <td className="px-6 py-4 whitespace-nowrap flex">
                                        {renderStars(agent.rating)}
                                        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">({agent.rating})</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex space-x-2">
                                            <a href={`tel:${agent.contactNumber}`} className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300">
                                                <Phone className="h-4 w-4" />
                                            </a>
                                            <a href={`mailto:${agent.email}`} className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300">
                                                <Mail className="h-4 w-4" />
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        No bank agents available
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Banking;
