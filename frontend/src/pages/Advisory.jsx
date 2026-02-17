import { useState, useEffect } from 'react';
import { Shield, TrendingUp, ExternalLink, Phone } from 'lucide-react';
import axios from 'axios';

const Advisory = () => {
    const [suggestions, setSuggestions] = useState([]);
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdvisoryData();
    }, []);

    const fetchAdvisoryData = async () => {
        try {
            const [advisoriesRes, agentsRes] = await Promise.all([
                axios.get('http://localhost:8080/api/v1/advisory/suggestions'),
                axios.get('http://localhost:8080/api/v1/advisory/agents')
            ]);
            setSuggestions(advisoriesRes.data || []);
            setAgents(agentsRes.data || []);
        } catch (error) {
            console.error('Error fetching advisory data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-8">Loading...</div>;
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Advisory & Suggestions</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suggestions.map((item, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-lg transition-shadow duration-300 border dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-full ${item.type === 'Insurance' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'}`}>
                                {item.type === 'Insurance' ? <Shield className="h-6 w-6" /> : <TrendingUp className="h-6 w-6" />}
                            </div>
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">{item.type}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{item.description}</p>
                        {item.contactNumber && (
                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-2 flex items-center">
                                <Phone className="h-4 w-4 mr-1" /> {item.contactNumber}
                            </p>
                        )}
                        {item.link && (
                            <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 text-sm font-medium flex items-center hover:text-primary-700 dark:hover:text-primary-300">
                                Visit Website <ExternalLink className="ml-1 h-4 w-4" />
                            </a>
                        )}
                    </div>
                ))}
            </div>

            <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-8">Bank Agents</h3>
            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border dark:border-gray-700">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    {agents.map((agent, index) => (
                        <li key={index} className="px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{agent.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{agent.bankName} - {agent.specialization}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{agent.location}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-600 dark:text-gray-300">{agent.contactNumber}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{agent.email}</p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default Advisory;
