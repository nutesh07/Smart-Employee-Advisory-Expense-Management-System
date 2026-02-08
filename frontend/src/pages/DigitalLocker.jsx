import React, { useState, useEffect } from 'react';
import { Upload, FileText, Download, Trash2, Eye, Plus, Search, Database, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const DigitalLocker = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showFetchModal, setShowFetchModal] = useState(false);
    const [activeTab, setActiveTab] = useState('my-documents');
    const [governmentCategories, setGovernmentCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [availableDocuments, setAvailableDocuments] = useState([]);
    const [uploadData, setUploadData] = useState({
        documentName: '',
        documentType: 'Identity',
        file: null
    });
    const { token } = useAuth();

    useEffect(() => {
        fetchDocuments();
        fetchGovernmentCategories();
        createSampleDocumentsIfNeeded();
    }, []);

    const fetchGovernmentCategories = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/documents/government/categories', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setGovernmentCategories(data);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const searchGovernmentDocuments = async (category) => {
        try {
            const response = await fetch(`http://localhost:8080/api/documents/government/search/${category}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setAvailableDocuments(data);
            }
        } catch (error) {
            console.error('Error searching documents:', error);
        }
    };

    const fetchGovernmentDocument = async (docId, category) => {
        try {
            const formData = new FormData();
            formData.append('docId', docId);
            formData.append('category', category);

            const response = await fetch('http://localhost:8080/api/documents/government/fetch', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                setShowFetchModal(false);
                fetchDocuments();
                alert('Document fetched successfully from government database!');
            } else {
                alert('Document already exists or fetch failed');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            alert('Fetch failed');
        }
    };

    const fetchDocuments = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/documents', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setDocuments(data);
            }
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const createSampleDocumentsIfNeeded = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/setup/sample-documents', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                console.log('Sample documents created');
                fetchDocuments(); // Refresh the list
            }
        } catch (error) {
            console.error('Error creating sample documents:', error);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        
        if (!uploadData.file || !uploadData.documentName) {
            alert('Please fill all fields and select a file');
            return;
        }

        const formData = new FormData();
        formData.append('file', uploadData.file);
        formData.append('documentName', uploadData.documentName);
        formData.append('documentType', uploadData.documentType);

        try {
            const response = await fetch('http://localhost:8080/api/documents/upload', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                setShowUploadModal(false);
                setUploadData({ documentName: '', documentType: 'Identity', file: null });
                fetchDocuments();
                alert('Document uploaded successfully!');
            } else {
                alert('Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('Upload failed');
        }
    };

    const handleDownload = async (id, name) => {
        try {
            const response = await fetch(`http://localhost:8080/api/documents/download/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = name;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error('Download error:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this document?')) {
            try {
                const response = await fetch(`http://localhost:8080/api/documents/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    fetchDocuments();
                    alert('Document deleted successfully!');
                }
            } catch (error) {
                console.error('Delete error:', error);
            }
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                <div className="text-xl text-gray-600">Loading documents...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Digital Locker</h1>
                        <p className="text-gray-600 mt-2">Securely store and manage your documents</p>
                    </div>
                    <div className="flex space-x-3">
                        <button 
                            onClick={() => setShowFetchModal(true)}
                            className="flex items-center px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl hover:from-green-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                            <Database className="h-5 w-5 mr-2" /> Fetch from Government
                        </button>
                        <button 
                            onClick={() => setShowUploadModal(true)}
                            className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                            <Plus className="h-5 w-5 mr-2" /> Upload Document
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6">
                    <div className="flex space-x-1 bg-white/50 p-1 rounded-lg w-fit">
                        <button
                            onClick={() => setActiveTab('my-documents')}
                            className={`px-6 py-3 rounded-md text-sm font-medium transition-colors ${
                                activeTab === 'my-documents'
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            <FileText className="h-4 w-4 inline mr-2" />
                            My Documents ({documents.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('government')}
                            className={`px-6 py-3 rounded-md text-sm font-medium transition-colors ${
                                activeTab === 'government'
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            <Database className="h-4 w-4 inline mr-2" />
                            Government Documents
                        </button>
                    </div>
                </div>

                
                {activeTab === 'my-documents' && (
                    <>
                        {/* Documents Grid */}
                        {documents.length === 0 ? (
                            <div className="text-center py-12">
                                <FileText className="h-24 w-24 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-xl font-medium text-gray-600 mb-2">No documents found</h3>
                                <p className="text-gray-500">Upload your first document or fetch from government databases</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {documents.map((doc) => (
                                    <div key={doc.id} className="bg-white/70 backdrop-blur-md rounded-xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300">
                                        <div className="flex flex-col items-center text-center">
                                            <div className="h-16 w-16 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-4">
                                                <FileText className="h-8 w-8 text-blue-600" />
                                            </div>
                                            
                                            <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate w-full" title={doc.documentName}>
                                                {doc.documentName}
                                            </h3>
                                            
                                            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full mb-2">
                                                {doc.documentType}
                                            </span>
                                            
                                            <div className="text-sm text-gray-500 mb-4">
                                                <div>{formatDate(doc.uploadDate)}</div>
                                                <div>{formatFileSize(doc.fileSize)}</div>
                                            </div>

                                            <div className="flex space-x-2 w-full">
                                                <button 
                                                    onClick={() => handleDownload(doc.id, doc.documentName)}
                                                    className="flex-1 flex justify-center items-center px-3 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg text-sm font-medium transition-colors"
                                                >
                                                    <Download className="h-4 w-4 mr-1" /> Download
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(doc.id)}
                                                    className="flex justify-center items-center px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-sm font-medium transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'government' && (
                    <div className="bg-white/70 backdrop-blur-md rounded-xl p-8 border border-white/20 shadow-lg">
                        <h3 className="text-xl font-semibold text-gray-800 mb-6">Available Government Document Categories</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {governmentCategories.map((category) => (
                                <button
                                    key={category}
                                    onClick={() => {
                                        setSelectedCategory(category);
                                        searchGovernmentDocuments(category);
                                        setShowFetchModal(true);
                                    }}
                                    className="p-4 bg-gradient-to-r from-green-50 to-blue-50 hover:from-green-100 hover:to-blue-100 rounded-lg border border-green-200 text-left transition-all duration-200"
                                >
                                    <div className="flex items-center">
                                        <Database className="h-6 w-6 text-green-600 mr-3" />
                                        <div>
                                            <div className="font-medium text-gray-800">{category.replace('_', ' ')}</div>
                                            <div className="text-sm text-gray-600">Click to browse documents</div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Fetch Government Documents Modal */}
                {showFetchModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-96 overflow-y-auto">
                            <h3 className="text-xl font-semibold text-gray-800 mb-4">
                                Fetch Documents from {selectedCategory.replace('_', ' ')} Database
                            </h3>
                            
                            {availableDocuments.length === 0 ? (
                                <div className="text-center py-8">
                                    <RefreshCw className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500">Loading available documents...</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {availableDocuments.map((doc, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                            <div className="flex items-center">
                                                <FileText className="h-6 w-6 text-blue-600 mr-3" />
                                                <div>
                                                    <div className="font-medium text-gray-800">{doc.name}</div>
                                                    <div className="text-sm text-gray-600">Issued by: {doc.issuer}</div>
                                                    <div className="text-xs text-green-600">Status: {doc.status}</div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => fetchGovernmentDocument(doc.docId, selectedCategory)}
                                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                            >
                                                Fetch Document
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            
                            <div className="flex justify-end mt-6">
                                <button
                                    onClick={() => {
                                        setShowFetchModal(false);
                                        setAvailableDocuments([]);
                                        setSelectedCategory('');
                                    }}
                                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                {showUploadModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                            <h3 className="text-xl font-semibold text-gray-800 mb-4">Upload Document</h3>
                            
                            <form onSubmit={handleUpload} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Document Name</label>
                                    <input
                                        type="text"
                                        value={uploadData.documentName}
                                        onChange={(e) => setUploadData({...uploadData, documentName: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter document name"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Document Type</label>
                                    <select
                                        value={uploadData.documentType}
                                        onChange={(e) => setUploadData({...uploadData, documentType: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Identity">Identity</option>
                                        <option value="Banking">Banking</option>
                                        <option value="Insurance">Insurance</option>
                                        <option value="Education">Education</option>
                                        <option value="Medical">Medical</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Select File</label>
                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) => setUploadData({...uploadData, file: e.target.files[0]})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Supported formats: PDF, JPG, PNG (Max 10MB)</p>
                                </div>

                                <div className="flex space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowUploadModal(false)}
                                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Upload
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DigitalLocker;