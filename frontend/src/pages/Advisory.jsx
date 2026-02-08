import { Shield, TrendingUp, ExternalLink } from 'lucide-react';

const Advisory = () => {
    const suggestions = [
        {
            title: "Term Life Insurance",
            description: "Coverage of ₹1Cr at just ₹500/month. Best for young professionals.",
            type: "Insurance",
            icon: Shield,
            link: "https://www.policybazaar.com"
        },
        {
            title: "HDFC Nifty 50 Index Fund",
            description: "Low cost index fund with 15% annual returns.",
            type: "Investment",
            icon: TrendingUp,
            link: "https://www.hdfcfund.com"
        },
        {
            title: "Bajaj Finserv Health",
            description: "Comprehensive health insurance for family.",
            type: "Insurance",
            icon: Shield,
            link: "https://www.bajajfinserv.in"
        }
    ];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Advisory & Suggestions</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suggestions.map((item, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow hover:shadow-lg transition-shadow duration-300 border dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-full ${item.type === 'Insurance' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'}`}>
                                <item.icon className="h-6 w-6" />
                            </div>
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">{item.type}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{item.description}</p>
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 text-sm font-medium flex items-center hover:text-primary-700 dark:hover:text-primary-300">
                            Visit Website <ExternalLink className="ml-1 h-4 w-4" />
                        </a>
                    </div>
                ))}
            </div>

            <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-8">Upcoming IPOs</h3>
            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border dark:border-gray-700">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    <li className="px-6 py-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">LIC Insurance IPO</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Expected Listing: 25 Jan 2026</p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300">
                            Open
                        </span>
                    </li>
                    <li className="px-6 py-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">Ola Electric</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Expected Listing: 10 Feb 2026</p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
                            Upcoming
                        </span>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default Advisory;
