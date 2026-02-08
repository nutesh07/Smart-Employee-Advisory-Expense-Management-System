import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import axios from 'axios';

const ContactUs = () => {
    const [activeTab, setActiveTab] = useState('faq');
    const [faqs, setFaqs] = useState({});
    const [expandedFAQ, setExpandedFAQ] = useState(null);
    const [showAIChat, setShowAIChat] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [chatMessages, setChatMessages] = useState([]);
    const [currentStep, setCurrentStep] = useState('initial');

    useEffect(() => {
        fetchFAQs();
    }, []);

    const fetchFAQs = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/contact/faqs');
            setFaqs(response.data);
        } catch (error) {
            console.error('Error fetching FAQs:', error);
        }
    };

    const toggleFAQ = (faqId) => {
        setExpandedFAQ(expandedFAQ === faqId ? null : faqId);
    };

    const startAIChat = () => {
        setChatMessages([
            { type: 'bot', text: 'How can I help you today?' }
        ]);
        setCurrentStep('initial');
        setShowAIChat(true);
    };

    const handleAIResponse = async (category, question) => {
        // Add user response
        setChatMessages(prev => [...prev, { type: 'user', text: question || category }]);
        
        let botResponse = '';
        let nextStep = 'followup';
        let showContactSupport = false;
        
        if (question) {
            // Predefined answers for common questions
            const answers = {
                'How does equal split work?': 'Equal split divides the total expense amount equally among all participants including the creator. For example, if you spend ₹300 and add 2 friends, each person pays ₹100.',
                'Why is someone pending payment?': 'A participant shows as "pending" when they haven\'t registered on our app yet. They\'ll receive a notification to join and settle the expense once they sign up.',
                'How to settle split expense?': 'Click "Pay Now" next to any pending amount. You can pay via UPI (PhonePe, GPay, Paytm, BHIM) or mark as paid if settled offline.',
                'What do I get in premium?': 'Premium includes unlimited splits, advanced expense analytics, priority customer support, and export features for your expense reports.',
                'How to upgrade subscription?': 'Go to Settings > Subscription and choose your plan. We accept all major payment methods including UPI, cards, and net banking.',
                'Can I cancel anytime?': 'Yes, you can cancel your premium subscription anytime from Settings. You\'ll continue to have premium features until your current billing period ends.',
                'How banking advisory works?': 'Our certified financial advisors provide personalized guidance on savings, investments, loans, and financial planning based on your profile and goals.',
                'Are advisors certified?': 'Yes, all our advisors are certified financial planners with minimum 5 years experience and are registered with relevant financial authorities.',
                'What does consultation cost?': 'First consultation is free for all users. Premium users get unlimited consultations. Regular users pay ₹299 per session after the first free consultation.',
                'Why payment failed?': 'Payment failures usually occur due to insufficient balance, network issues, or bank server problems. Please check your balance and try again.',
                'How to get refund?': 'Refunds are processed within 5-7 business days. Contact our support team with your transaction ID for faster processing.',
                'Which UPI apps supported?': 'We support all major UPI apps including PhonePe, Google Pay, Paytm, BHIM, Amazon Pay, and any UPI-enabled banking app.'
            };
            
            botResponse = answers[question];
            if (!botResponse) {
                botResponse = 'I don\'t have a specific answer for that question. Our customer support team can provide detailed assistance.';
                showContactSupport = true;
            }
        } else {
            // Category selected, show follow-up questions
            botResponse = `Here are some common questions about ${category}:`;
            nextStep = category;
        }
        
        // Add bot response
        setTimeout(() => {
            setChatMessages(prev => [...prev, { type: 'bot', text: botResponse }]);
            if (showContactSupport) {
                setChatMessages(prev => [...prev, { type: 'bot', text: 'Would you like to contact our support team for personalized help?' }]);
                setCurrentStep('contact-support');
            } else {
                setCurrentStep(nextStep);
            }
        }, 500);
    };

    const handleContactOption = (type) => {
        switch (type) {
            case 'call':
                window.open('tel:+911234567890');
                break;
            case 'email':
                window.open('mailto:support@smartapp.com');
                break;
            case 'ticket':
                alert('Ticket form will open here');
                break;
        }
        setShowContactModal(false);
    };

    const renderChatButtons = () => {
        const categoryQuestions = {
            'Split Expense': ['How does equal split work?', 'Why is someone pending payment?', 'How to settle split expense?'],
            'Subscription': ['What do I get in premium?', 'How to upgrade subscription?', 'Can I cancel anytime?'],
            'Bank Advisory': ['How banking advisory works?', 'Are advisors certified?', 'What does consultation cost?'],
            'Payment Issue': ['Why payment failed?', 'How to get refund?', 'Which UPI apps supported?']
        };

        if (currentStep === 'initial') {
            return (
                <div className="space-y-2 mt-3">
                    {Object.keys(categoryQuestions).map((category) => (
                        <button
                            key={category}
                            onClick={() => handleAIResponse(category)}
                            className="block w-full text-left px-3 py-2 text-sm border border-gray-300 rounded bg-white hover:bg-gray-50"
                        >
                            {category}
                        </button>
                    ))}
                </div>
            );
        }

        if (categoryQuestions[currentStep]) {
            return (
                <div className="space-y-2 mt-3">
                    {categoryQuestions[currentStep].map((question) => (
                        <button
                            key={question}
                            onClick={() => handleAIResponse(currentStep, question)}
                            className="block w-full text-left px-3 py-2 text-sm border border-gray-300 rounded bg-white hover:bg-gray-50"
                        >
                            {question}
                        </button>
                    ))}
                    <button
                        onClick={() => {
                            setChatMessages([{ type: 'bot', text: 'How can I help you today?' }]);
                            setCurrentStep('initial');
                        }}
                        className="block w-full text-left px-3 py-2 text-sm border border-gray-300 rounded bg-gray-50 hover:bg-gray-100"
                    >
                        Back to categories
                    </button>
                </div>
            );
        }

        if (currentStep === 'followup') {
            return (
                <div className="space-y-2 mt-3">
                    <button
                        onClick={() => {
                            setChatMessages([{ type: 'bot', text: 'How can I help you today?' }]);
                            setCurrentStep('initial');
                        }}
                        className="block w-full text-left px-3 py-2 text-sm border border-gray-300 rounded bg-white hover:bg-gray-50"
                    >
                        Ask another question
                    </button>
                    <button
                        onClick={() => {
                            setShowAIChat(false);
                            setChatMessages([]);
                            setCurrentStep('initial');
                        }}
                        className="block w-full text-left px-3 py-2 text-sm border border-gray-300 rounded bg-red-50 hover:bg-red-100 text-red-700"
                    >
                        End Chat
                    </button>
                </div>
            );
        }

        if (currentStep === 'contact-support') {
            return (
                <div className="space-y-2 mt-3">
                    <button
                        onClick={() => setShowContactModal(true)}
                        className="block w-full text-left px-3 py-2 text-sm border border-blue-300 rounded bg-blue-50 hover:bg-blue-100 text-blue-700"
                    >
                        Contact Customer Support
                    </button>
                    <button
                        onClick={() => {
                            setChatMessages([{ type: 'bot', text: 'How can I help you today?' }]);
                            setCurrentStep('initial');
                        }}
                        className="block w-full text-left px-3 py-2 text-sm border border-gray-300 rounded bg-white hover:bg-gray-50"
                    >
                        Ask another question
                    </button>
                    <button
                        onClick={() => {
                            setShowAIChat(false);
                            setChatMessages([]);
                            setCurrentStep('initial');
                        }}
                        className="block w-full text-left px-3 py-2 text-sm border border-gray-300 rounded bg-red-50 hover:bg-red-100 text-red-700"
                    >
                        End Chat
                    </button>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-medium text-gray-900 dark:text-white mb-2">Help & Support</h1>
                <p className="text-gray-600 dark:text-gray-400">Find answers to your questions</p>
            </div>

            {/* Top Navigation Buttons */}
            <div className="flex space-x-4 mb-6 border-b border-gray-200 dark:border-gray-700">
                <button
                    onClick={() => setActiveTab('faq')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'faq' 
                            ? 'border-gray-900 dark:border-white text-gray-900 dark:text-white' 
                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                    FAQ
                </button>
                <button
                    onClick={() => {
                        setActiveTab('ai');
                        startAIChat();
                    }}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'ai' 
                            ? 'border-gray-900 dark:border-white text-gray-900 dark:text-white' 
                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                    AI Assistant
                </button>
                <button
                    onClick={() => setActiveTab('contact')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'contact' 
                            ? 'border-gray-900 dark:border-white text-gray-900 dark:text-white' 
                            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                    Contact Support
                </button>
            </div>

            {/* FAQ Content */}
            {activeTab === 'faq' && (
                <div className="bg-white dark:bg-gray-800">
                    {Object.entries(faqs).map(([category, categoryFAQs]) => (
                        <div key={category} className="mb-6">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
                                {category}
                            </h3>
                            <div className="space-y-2">
                                {categoryFAQs.map((faq) => (
                                    <div key={faq.id} className="border border-gray-200 dark:border-gray-700 rounded">
                                        <button
                                            onClick={() => toggleFAQ(faq.id)}
                                            className="w-full px-4 py-3 text-left flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700"
                                        >
                                            <span className="font-medium text-gray-900 dark:text-white">{faq.question}</span>
                                            {expandedFAQ === faq.id ? 
                                                <ChevronUp className="h-4 w-4 text-gray-500 dark:text-gray-400" /> : 
                                                <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                                            }
                                        </button>
                                        {expandedFAQ === faq.id && (
                                            <div className="px-4 pb-3 text-gray-700 dark:text-gray-300 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                                                {faq.answer}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* AI Assistant Content */}
            {activeTab === 'ai' && (
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded h-96 flex flex-col">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                        <h3 className="font-medium text-gray-900 dark:text-white">AI Assistant</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Click on options below for instant help</p>
                    </div>
                    
                    <div className="flex-1 p-4 overflow-y-auto">
                        <div className="space-y-4">
                            {chatMessages.map((message, index) => (
                                <div key={index} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs px-3 py-2 rounded text-sm ${
                                        message.type === 'user' 
                                            ? 'bg-gray-200 dark:bg-gray-600 text-gray-900 dark:text-white' 
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                                    }`}>
                                        {message.text}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {renderChatButtons()}
                    </div>
                    
                    <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                        <button
                            onClick={() => setShowContactModal(true)}
                            className="w-full text-center px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-white"
                        >
                            Contact Customer Support
                        </button>
                    </div>
                </div>
            )}

            {/* Contact Support Content */}
            {activeTab === 'contact' && (
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-6">
                    <div className="space-y-4">
                        <button
                            onClick={() => handleContactOption('call')}
                            className="w-full text-left p-4 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            <div className="font-medium text-gray-900 dark:text-white">Call Support</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">+91 12345 67890</div>
                        </button>
                        
                        <button
                            onClick={() => handleContactOption('email')}
                            className="w-full text-left p-4 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            <div className="font-medium text-gray-900 dark:text-white">Email Support</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">support@smartapp.com</div>
                        </button>
                        
                        <button
                            onClick={() => handleContactOption('ticket')}
                            className="w-full text-left p-4 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            <div className="font-medium text-gray-900 dark:text-white">Raise a Ticket</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Get detailed help</div>
                        </button>
                    </div>
                </div>
            )}

            {/* Contact Support Modal */}
            {showContactModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded w-full max-w-sm">
                        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="font-medium text-gray-900 dark:text-white">Contact Support</h3>
                            <button onClick={() => setShowContactModal(false)}>
                                <X className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                            </button>
                        </div>
                        
                        <div className="p-4 space-y-3">
                            <button
                                onClick={() => handleContactOption('call')}
                                className="w-full text-left p-3 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                <div className="font-medium text-gray-900 dark:text-white">Call Support</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">+91 12345 67890</div>
                            </button>
                            
                            <button
                                onClick={() => handleContactOption('email')}
                                className="w-full text-left p-3 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                <div className="font-medium text-gray-900 dark:text-white">Email Support</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">support@smartapp.com</div>
                            </button>
                            
                            <button
                                onClick={() => handleContactOption('ticket')}
                                className="w-full text-left p-3 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                <div className="font-medium text-gray-900 dark:text-white">Raise a Ticket</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Get detailed help</div>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContactUs;