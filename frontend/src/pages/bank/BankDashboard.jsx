import { useState, useEffect } from 'react';
import { Users, FileText, Building2, Phone, Mail, Plus, Edit, Trash2, X, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const BankDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalAdvisories: 0,
        totalAgents: 0,
        activeUsers: 0,
        pendingRequests: 0
    });
    const [advisories, setAdvisories] = useState([]);
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentView, setCurrentView] = useState('dashboard');
    const [showAdvisoryModal, setShowAdvisoryModal] = useState(false);
    const [showAgentModal, setShowAgentModal] = useState(false);
    const [editingAdvisory, setEditingAdvisory] = useState(null);
    const [editingAgent, setEditingAgent] = useState(null);
    const [advisoryForm, setAdvisoryForm] = useState({
        title: '',
        description: '',
        type: '',
        link: '',
        contactNumber: ''
    });
    const [agentForm, setAgentForm] = useState({
        name: '',
        specialization: '',
        contactNumber: '',
        email: '',
        location: ''
    });

    useEffect(() => {
        fetchBankData();
    }, []);

    const fetchBankData = async () => {
        try {
            const dashboardRes = await axios.get('http://localhost:8080/api/v1/bank/dashboard');
            setStats(dashboardRes.data);

            const advisoriesRes = await axios.get('http://localhost:8080/api/v1/bank/advisories');
            setAdvisories(advisoriesRes.data);

            const agentsRes = await axios.get('http://localhost:8080/api/v1/bank/agents');
            setAgents(agentsRes.data);

            setLoading(false);
        } catch (error) {
            console.error('Error fetching bank data:', error);
            setLoading(false);
        }
    };

    const handleAddAdvisory = () => {
        setEditingAdvisory(null);
        setAdvisoryForm({ title: '', description: '', type: '', link: '', contactNumber: '' });
        setShowAdvisoryModal(true);
    };

    const handleEditAdvisory = (advisory) => {
        setEditingAdvisory(advisory);
        setAdvisoryForm(advisory);
        setShowAdvisoryModal(true);
    };

    const handleDeleteAdvisory = async (id) => {
        if (window.confirm('Are you sure you want to delete this advisory?')) {
            try {
                await axios.delete(`http://localhost:8080/api/v1/bank/advisories/${id}`);
                fetchBankData();
            } catch (error) {
                console.error('Error deleting advisory:', error);
            }
        }
    };

    const handleAdvisorySubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingAdvisory) {
                await axios.put(`http://localhost:8080/api/v1/bank/advisories/${editingAdvisory.id}`, advisoryForm);
            } else {
                await axios.post('http://localhost:8080/api/v1/bank/advisories', advisoryForm);
            }
            setShowAdvisoryModal(false);
            fetchBankData();
        } catch (error) {
            console.error('Error saving advisory:', error);
        }
    };

    const handleAddAgent = () => {
        setEditingAgent(null);
        setAgentForm({ name: '', specialization: '', contactNumber: '', email: '', location: '' });
        setShowAgentModal(true);
    };

    const handleEditAgent = (agent) => {
        setEditingAgent(agent);
        setAgentForm(agent);
        setShowAgentModal(true);
    };

    const handleDeleteAgent = async (id) => {
        if (window.confirm('Are you sure you want to delete this agent?')) {
            try {
                await axios.delete(`http://localhost:8080/api/v1/bank/agents/${id}`);
                fetchBankData();
            } catch (error) {
                console.error('Error deleting agent:', error);
            }
        }
    };

    const handleAgentSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingAgent) {
                await axios.put(`http://localhost:8080/api/v1/bank/agents/${editingAgent.id}`, agentForm);
            } else {
                await axios.post('http://localhost:8080/api/v1/bank/agents', agentForm);
            }
            setShowAgentModal(false);
            fetchBankData();
        } catch (error) {
            console.error('Error saving agent:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (currentView === 'advisories') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="px-3 sm:px-6 lg:px-8 py-3 sm:py-6 lg:py-8">
                    <button onClick={() => setCurrentView('dashboard')} className="mb-3 sm:mb-4 flex items-center text-blue-600 hover:text-blue-700 text-sm sm:text-base py-2">
                        <ArrowLeft className="h-5 w-5 mr-2" />
                        Back to Dashboard
                    </button>
                    
                    <div className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg border border-gray-100">
                        <div className="px-3 sm:px-6 py-3 sm:py-5 border-b border-gray-200 flex flex-col gap-3">
                            <div>
                                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Advisories Management</h2>
                                <p className="text-xs sm:text-sm text-gray-600 mt-1">Manage banking advisories and services</p>
                            </div>
                            <button onClick={handleAddAdvisory} className="w-full sm:w-auto flex items-center justify-center px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                                <Plus className="h-5 w-5 mr-2" />
                                Add Advisory
                            </button>
                        </div>
                        <div className="p-3 sm:p-6">
                            {advisories.length > 0 ? (
                                <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-1 lg:grid-cols-2 sm:gap-4">
                                    {advisories.map((advisory) => (
                                        <div key={advisory.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex-1 pr-2">
                                                    <h3 className="font-bold text-sm sm:text-base text-gray-900 mb-2 break-words">{advisory.title}</h3>
                                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{advisory.type}</span>
                                                </div>
                                                <div className="flex gap-2 flex-shrink-0">
                                                    <button onClick={() => handleEditAdvisory(advisory)} className="p-2.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 active:bg-blue-300">
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                    <button onClick={() => handleDeleteAdvisory(advisory.id)} className="p-2.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 active:bg-red-300">
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="text-xs sm:text-sm text-gray-700 mb-3 break-words">{advisory.description}</p>
                                            {advisory.contactNumber && (
                                                <div className="flex items-center text-xs sm:text-sm text-gray-600">
                                                    <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                                                    <span className="break-all">{advisory.contactNumber}</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                                    <p className="text-gray-500 text-sm sm:text-base">No advisories available</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (currentView === 'agents') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="px-3 sm:px-6 lg:px-8 py-3 sm:py-6 lg:py-8">
                    <button onClick={() => setCurrentView('dashboard')} className="mb-3 sm:mb-4 flex items-center text-green-600 hover:text-green-700 text-sm sm:text-base py-2">
                        <ArrowLeft className="h-5 w-5 mr-2" />
                        Back to Dashboard
                    </button>
                    
                    <div className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg border border-gray-100">
                        <div className="px-3 sm:px-6 py-3 sm:py-5 border-b border-gray-200 flex flex-col gap-3">
                            <div>
                                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Bank Agents Management</h2>
                                <p className="text-xs sm:text-sm text-gray-600 mt-1">Manage your bank representatives</p>
                            </div>
                            <button onClick={handleAddAgent} className="w-full sm:w-auto flex items-center justify-center px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">
                                <Plus className="h-5 w-5 mr-2" />
                                Add Agent
                            </button>
                        </div>
                        <div className="p-3 sm:p-6">
                            {agents.length > 0 ? (
                                <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-1 lg:grid-cols-2 sm:gap-4">
                                    {agents.map((agent) => (
                                        <div key={agent.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex-1 pr-2">
                                                    <h3 className="font-bold text-sm sm:text-base text-gray-900 mb-1 break-words">{agent.name}</h3>
                                                    <p className="text-xs text-gray-600 mb-2">{agent.specialization}</p>
                                                </div>
                                                <div className="flex gap-2 flex-shrink-0">
                                                    <button onClick={() => handleEditAgent(agent)} className="p-2.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 active:bg-blue-300">
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                    <button onClick={() => handleDeleteAgent(agent.id)} className="p-2.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 active:bg-red-300">
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center text-xs sm:text-sm text-gray-700">
                                                    <Phone className="h-4 w-4 mr-2 flex-shrink-0 text-green-600" />
                                                    <span className="break-all">{agent.contactNumber}</span>
                                                </div>
                                                <div className="flex items-center text-xs sm:text-sm text-gray-700">
                                                    <Mail className="h-4 w-4 mr-2 flex-shrink-0 text-green-600" />
                                                    <span className="break-all">{agent.email}</span>
                                                </div>
                                                <div className="flex items-center text-xs sm:text-sm text-gray-700">
                                                    <Building2 className="h-4 w-4 mr-2 flex-shrink-0 text-green-600" />
                                                    <span className="break-words">{agent.location}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                                    <p className="text-gray-500 text-sm sm:text-base">No agents found</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="px-3 sm:px-6 lg:px-8 py-3 sm:py-6 lg:py-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6 lg:mb-8">
                    <div className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg p-4 sm:p-5 lg:p-6 border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total Advisories</p>
                                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{stats.totalAdvisories}</p>
                            </div>
                            <div className="bg-blue-100 p-2 sm:p-2.5 lg:p-3 rounded-lg">
                                <FileText className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg p-4 sm:p-5 lg:p-6 border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Bank Agents</p>
                                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{stats.totalAgents}</p>
                            </div>
                            <div className="bg-green-100 p-2 sm:p-2.5 lg:p-3 rounded-lg">
                                <Users className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg p-4 sm:p-5 lg:p-6 border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Active Users</p>
                                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{stats.activeUsers}</p>
                            </div>
                            <div className="bg-purple-100 p-2 sm:p-2.5 lg:p-3 rounded-lg">
                                <Building2 className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-purple-600" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg p-4 sm:p-5 lg:p-6 border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Pending Requests</p>
                                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{stats.pendingRequests}</p>
                            </div>
                            <div className="bg-yellow-100 p-2 sm:p-2.5 lg:p-3 rounded-lg">
                                <Mail className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-yellow-600" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                    <div onClick={() => setCurrentView('advisories')} className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg p-4 sm:p-5 lg:p-6 border border-gray-100 cursor-pointer active:scale-95 transition-transform">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Advisory Management</h3>
                            <FileText className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-blue-600" />
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mb-3">Manage banking advisories and services</p>
                        <div className="flex justify-between text-xs sm:text-sm">
                            <span className="text-gray-500">Total Advisories:</span>
                            <span className="font-medium">{stats.totalAdvisories}</span>
                        </div>
                    </div>

                    <div onClick={() => setCurrentView('agents')} className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg p-4 sm:p-5 lg:p-6 border border-gray-100 cursor-pointer active:scale-95 transition-transform">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Agent Management</h3>
                            <Users className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-green-600" />
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mb-3">Manage your bank representatives</p>
                        <div className="flex justify-between text-xs sm:text-sm">
                            <span className="text-gray-500">Total Agents:</span>
                            <span className="font-medium">{stats.totalAgents}</span>
                        </div>
                    </div>
                </div>
            </div>

            {showAdvisoryModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-start sm:items-center justify-center p-3 sm:p-4">
                    <div className="relative bg-white w-full max-w-md rounded-lg shadow-xl my-3 sm:my-8">
                        <div className="flex justify-between items-center px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">{editingAdvisory ? 'Edit' : 'Add'} Advisory</h3>
                            <button onClick={() => setShowAdvisoryModal(false)} className="text-gray-400 hover:text-gray-600 p-1">
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <form onSubmit={handleAdvisorySubmit} className="px-4 sm:px-5 py-4 space-y-3 sm:space-y-4">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input type="text" required value={advisoryForm.title} onChange={(e) => setAdvisoryForm({...advisoryForm, title: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea required value={advisoryForm.description} onChange={(e) => setAdvisoryForm({...advisoryForm, description: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" rows="3" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Type</label>
                                <input type="text" required value={advisoryForm.type} onChange={(e) => setAdvisoryForm({...advisoryForm, type: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                                <input type="text" value={advisoryForm.contactNumber} onChange={(e) => setAdvisoryForm({...advisoryForm, contactNumber: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Link</label>
                                <input type="text" value={advisoryForm.link} onChange={(e) => setAdvisoryForm({...advisoryForm, link: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAdvisoryModal(false)} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 active:bg-gray-100">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 border border-transparent rounded-lg text-sm font-medium text-white hover:bg-blue-700 active:bg-blue-800">{editingAdvisory ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showAgentModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-start sm:items-center justify-center p-3 sm:p-4">
                    <div className="relative bg-white w-full max-w-md rounded-lg shadow-xl my-3 sm:my-8">
                        <div className="flex justify-between items-center px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">{editingAgent ? 'Edit' : 'Add'} Agent</h3>
                            <button onClick={() => setShowAgentModal(false)} className="text-gray-400 hover:text-gray-600 p-1">
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <form onSubmit={handleAgentSubmit} className="px-4 sm:px-5 py-4 space-y-3 sm:space-y-4">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input type="text" required value={agentForm.name} onChange={(e) => setAgentForm({...agentForm, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Specialization</label>
                                <input type="text" required value={agentForm.specialization} onChange={(e) => setAgentForm({...agentForm, specialization: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                                <input type="text" required value={agentForm.contactNumber} onChange={(e) => setAgentForm({...agentForm, contactNumber: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" required value={agentForm.email} onChange={(e) => setAgentForm({...agentForm, email: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Location</label>
                                <input type="text" required value={agentForm.location} onChange={(e) => setAgentForm({...agentForm, location: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAgentModal(false)} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 active:bg-gray-100">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-2.5 bg-green-600 border border-transparent rounded-lg text-sm font-medium text-white hover:bg-green-700 active:bg-green-800">{editingAgent ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BankDashboard;
