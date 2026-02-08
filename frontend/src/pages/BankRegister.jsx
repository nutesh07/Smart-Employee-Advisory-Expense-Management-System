import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Shield } from 'lucide-react';
import axios from 'axios';

const BankRegister = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        bankName: '',
        contactPerson: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        ifscCode: '',
        securityQuestion: '',
        securityAnswer: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [bankDetails, setBankDetails] = useState(null);
    const [ifscLoading, setIfscLoading] = useState(false);

    const securityQuestions = [
        "What was the name of your first pet?",
        "What is your mother's maiden name?",
        "What was the name of your first school?",
        "What is your favorite movie?",
        "What city were you born in?",
        "What is your favorite food?"
    ];

    const validateField = (name, value) => {
        const errors = {};
        
        switch (name) {
            case 'bankName':
            case 'contactPerson':
                if (!/^[a-zA-Z\s&.-]+$/.test(value)) {
                    errors[name] = 'Should only contain letters and basic symbols';
                }
                break;
            case 'email':
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    errors[name] = 'Please enter a valid email address';
                }
                break;
            case 'password':
                if (value.length < 8) {
                    errors[name] = 'Password must be at least 8 characters long';
                } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
                    errors[name] = 'Password must contain uppercase, lowercase and number';
                }
                break;
            case 'phone':
                if (!/^[6-9]\d{9}$/.test(value)) {
                    errors[name] = 'Please enter a valid 10-digit phone number';
                }
                break;
            case 'ifscCode':
                if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value)) {
                    errors[name] = 'Please enter a valid IFSC code (e.g., SBIN0000123)';
                }
                break;
        }
        
        return errors;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
        
        // Validate field on change
        const fieldErrors = validateField(name, value);
        setValidationErrors(prev => ({
            ...prev,
            [name]: fieldErrors[name] || null
        }));
        
        // Auto-fetch bank details when IFSC is entered
        if (name === 'ifscCode' && value.length === 11 && !fieldErrors[name]) {
            fetchBankDetails(value);
        } else if (name === 'ifscCode' && value.length < 11) {
            setBankDetails(null);
        }
    };

    const fetchBankDetails = async (ifscCode) => {
        setIfscLoading(true);
        try {
            const response = await axios.get(`https://ifsc.razorpay.com/${ifscCode}`);
            setBankDetails(response.data);
            // Auto-fill bank name if fetched successfully
            setFormData(prev => ({
                ...prev,
                bankName: response.data.BANK
            }));
        } catch (error) {
            setBankDetails(null);
        } finally {
            setIfscLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate all fields
        const allErrors = {};
        Object.keys(formData).forEach(key => {
            if (key !== 'address') { // Address is optional
                const fieldErrors = validateField(key, formData[key]);
                if (fieldErrors[key]) {
                    allErrors[key] = fieldErrors[key];
                }
            }
        });
        
        if (Object.keys(allErrors).length > 0) {
            setValidationErrors(allErrors);
            return;
        }
        
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:8080/api/v1/auth/register/bank', formData);
            
            if (response.data.token) {
                navigate('/login');
            }
        } catch (err) {
            console.error('Registration error:', err.response?.data);
            setError(err.response?.data?.error || 'Bank registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-blue-600 mb-2">Smart</h1>
                    <p className="text-gray-600">Employee Management System</p>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Register Your Bank
                </h2>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="bankName" className="block text-sm font-medium text-gray-700">
                                Bank Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="bankName"
                                name="bankName"
                                type="text"
                                required
                                value={formData.bankName}
                                onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="contactPerson" className="block text-sm font-medium text-gray-700">
                                Manager Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="contactPerson"
                                name="contactPerson"
                                type="text"
                                required
                                value={formData.contactPerson}
                                onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Enter manager's full name"
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email address <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                                Contact Number <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Enter bank's contact number"
                            />
                        </div>

                        <div>
                            <label htmlFor="ifscCode" className="block text-sm font-medium text-gray-700">
                                IFSC Code <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    id="ifscCode"
                                    name="ifscCode"
                                    type="text"
                                    required
                                    placeholder="e.g., SBIN0000123"
                                    value={formData.ifscCode}
                                    onChange={handleChange}
                                    className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                                {ifscLoading && (
                                    <div className="absolute right-3 top-3">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Bank Details Display */}
                            {bankDetails && (
                                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                                    <h4 className="text-sm font-medium text-green-800 mb-2">Bank Details Found:</h4>
                                    <div className="text-sm text-green-700 space-y-1">
                                        <p><span className="font-medium">Bank:</span> {bankDetails.BANK}</p>
                                        <p><span className="font-medium">Branch:</span> {bankDetails.BRANCH}</p>
                                        <p><span className="font-medium">Address:</span> {bankDetails.ADDRESS}</p>
                                        <p><span className="font-medium">City:</span> {bankDetails.CITY}</p>
                                        <p><span className="font-medium">State:</span> {bankDetails.STATE}</p>
                                        <p><span className="font-medium">Contact:</span> {bankDetails.CONTACT || 'N/A'}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <label htmlFor="securityQuestion" className="block text-sm font-medium text-gray-700">
                                Security Question <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Shield className="h-5 w-5 text-gray-400" />
                                </div>
                                <select
                                    id="securityQuestion"
                                    name="securityQuestion"
                                    required
                                    value={formData.securityQuestion}
                                    onChange={handleChange}
                                    className="mt-1 block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                >
                                    <option value="">Select a security question</option>
                                    {securityQuestions.map((question, index) => (
                                        <option key={index} value={question}>{question}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="securityAnswer" className="block text-sm font-medium text-gray-700">
                                Security Answer <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="securityAnswer"
                                name="securityAnswer"
                                type="text"
                                required
                                value={formData.securityAnswer}
                                onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                placeholder="Enter your answer"
                            />
                        </div>

                        <div>
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                                Address
                            </label>
                            <textarea
                                id="address"
                                name="address"
                                rows={3}
                                value={formData.address}
                                onChange={handleChange}
                                className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Password <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1 relative">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4 text-gray-400" />
                                    ) : (
                                        <Eye className="h-4 w-4 text-gray-400" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-600 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Registering Bank...' : 'Register Bank'}
                            </button>
                        </div>

                        <div className="text-center">
                            <Link to="/login" className="text-blue-600 hover:text-blue-500">
                                Already have an account? Sign in
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BankRegister;