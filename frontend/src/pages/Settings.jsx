import { Bell, User, Shield, Camera, CreditCard, DollarSign, Mail, Phone, MapPin, Briefcase, Eye, EyeOff, Save } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import SubscriptionManager from '../components/SubscriptionManager';

const Settings = () => {
    const { token, user, updateUser } = useAuth();
    const [userProfile, setUserProfile] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        occupation: '',
        monthlyBudget: '',
        budgetAlertThreshold: 80,
        emailNotifications: true,
        pushNotifications: true,
        budgetAlerts: true,
        twoFactorEnabled: false,
        subscriptionPlan: 'FREE',
        profilePhoto: ''
    });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/v1/user/profile');
            const userData = response.data;
            setUserProfile({
                name: userData.name || '',
                email: userData.email || '',
                phone: userData.phone || '',
                address: userData.address || '',
                occupation: userData.occupation || '',
                monthlyBudget: userData.monthlyBudget || '',
                budgetAlertThreshold: userData.budgetAlertThreshold || 80,
                emailNotifications: userData.emailNotifications !== false,
                pushNotifications: userData.pushNotifications !== false,
                budgetAlerts: userData.budgetAlerts !== false,
                twoFactorEnabled: userData.twoFactorEnabled || false,
                subscriptionPlan: userData.subscriptionPlan || 'FREE',
                profilePhoto: userData.profilePhoto || ''
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching profile:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setUserProfile(prev => ({ ...prev, [field]: value }));
        setHasChanges(true);
    };

    const checkBudgetAlert = async (monthlyBudget, alertThreshold) => {
        try {
            // Get current month expenses
            const expensesResponse = await axios.get('http://localhost:8080/api/v1/expenses');
            const expenses = expensesResponse.data;
            
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();
            
            const monthlyTotal = expenses
                .filter(exp => {
                    const expDate = new Date(exp.expenseDate);
                    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
                })
                .reduce((sum, exp) => sum + exp.amount, 0);
            
            const budgetUsedPercentage = (monthlyTotal / monthlyBudget) * 100;
            
            if (budgetUsedPercentage >= alertThreshold) {
                const message = budgetUsedPercentage >= 100 
                    ? `Budget exceeded! You've spent ₹${monthlyTotal.toLocaleString()} out of ₹${monthlyBudget.toLocaleString()}`
                    : `Budget alert! You've used ${budgetUsedPercentage.toFixed(1)}% of your monthly budget (₹${monthlyTotal.toLocaleString()} / ₹${monthlyBudget.toLocaleString()})`;
                
                await axios.post('http://localhost:8080/api/v1/notifications', {
                    title: budgetUsedPercentage >= 100 ? 'Budget Exceeded' : 'Budget Alert',
                    message: message,
                    type: 'BUDGET_ALERT'
                });
                
                setMessage('Budget notification created!');
            }
        } catch (error) {
            console.error('Error checking budget:', error);
        }
    };

    const saveProfile = async () => {
        try {
            console.log('Saving profile:', userProfile);
            const response = await axios.put('http://localhost:8080/api/v1/user/profile', userProfile);
            console.log('Profile saved successfully:', response.data);
            if (updateUser) updateUser(response.data);
            
            // Check budget immediately after saving
            await checkBudgetAlert(userProfile.monthlyBudget, userProfile.budgetAlertThreshold);
            
            setMessage('Profile updated successfully');
            setHasChanges(false);
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Error saving profile:', error);
            setError('Failed to update profile: ' + (error.response?.data?.message || error.message));
            setTimeout(() => setError(''), 3000);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setError('New passwords do not match');
            return;
        }
        try {
            await axios.post('http://localhost:8080/api/v1/user/change-password', {
                oldPassword: passwordForm.oldPassword,
                newPassword: passwordForm.newPassword
            });
            setMessage('Password changed successfully');
            setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
            setShowPasswordForm(false);
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to change password');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        console.log('Uploading file:', file.name, file.size);
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const response = await axios.post('http://localhost:8080/api/v1/user/upload-photo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            console.log('Photo upload response:', response.data);
            const updatedProfile = { ...userProfile, profilePhoto: response.data.photoUrl };
            setUserProfile(updatedProfile);
            if (updateUser) updateUser({ ...user, profilePhoto: response.data.photoUrl });
            setMessage('Profile photo updated successfully');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Photo upload error:', error);
            setError('Failed to upload photo: ' + (error.response?.data?.error || error.message));
            setTimeout(() => setError(''), 3000);
        }
    };

    const toggleSetting = async (field, value) => {
        try {
            const updates = { [field]: value };
            const response = await axios.put('http://localhost:8080/api/v1/user/profile', updates);
            setUserProfile(prev => ({ ...prev, [field]: value }));
            if (updateUser) updateUser(response.data);
            setMessage('Settings updated successfully');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setError('Failed to update settings');
            setTimeout(() => setError(''), 3000);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64">Loading...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings & Profile</h2>
                {message && (
                    <div className="bg-green-100 dark:bg-green-900/20 border border-green-400 dark:border-green-600 text-green-700 dark:text-green-300 px-4 py-3 rounded">
                        {message}
                    </div>
                )}
                {error && (
                    <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded">
                        {error}
                    </div>
                )}
            </div>

            {/* Tab Navigation */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-8">
                    {[
                        { id: 'profile', name: 'Profile', icon: User },
                        { id: 'budget', name: 'Budget & Alerts', icon: DollarSign },
                        { id: 'subscription', name: 'Subscription', icon: CreditCard },
                        { id: 'security', name: 'Security', icon: Shield },
                        { id: 'notifications', name: 'Notifications', icon: Bell }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === tab.id
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                                }`}
                            >
                                <Icon className="h-4 w-4 mr-2" />
                                {tab.name}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div className="space-y-6">
                    {/* Profile Photo Section */}
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Profile Photo</h3>
                        <div className="flex items-center space-x-6">
                            <div className="relative">
                                <div className="h-24 w-24 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                                    {userProfile.profilePhoto ? (
                                        <img 
                                            src={`http://localhost:8080${userProfile.profilePhoto}`} 
                                            alt="Profile" 
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <User className="h-12 w-12 text-gray-400 dark:text-gray-500" />
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-2 cursor-pointer hover:bg-blue-700">
                                    <Camera className="h-4 w-4 text-white" />
                                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                                </label>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Upload a new profile photo</p>
                                <p className="text-xs text-gray-500 dark:text-gray-500">JPG, PNG up to 5MB</p>
                            </div>
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border dark:border-gray-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Personal Information</h3>
                            <button
                                onClick={saveProfile}
                                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
                            >
                                <Save className="h-4 w-4 mr-2" />
                                Save Changes
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    <User className="h-4 w-4 inline mr-1" />Full Name
                                </label>
                                <input
                                    type="text"
                                    value={userProfile.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    <Mail className="h-4 w-4 inline mr-1" />Email Address
                                </label>
                                <input
                                    type="email"
                                    value={userProfile.email}
                                    disabled
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                                />
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Email cannot be changed</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    <Phone className="h-4 w-4 inline mr-1" />Phone Number
                                </label>
                                <input
                                    type="tel"
                                    value={userProfile.phone}
                                    onChange={(e) => handleInputChange('phone', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    <Briefcase className="h-4 w-4 inline mr-1" />Occupation
                                </label>
                                <input
                                    type="text"
                                    value={userProfile.occupation}
                                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    <MapPin className="h-4 w-4 inline mr-1" />Address
                                </label>
                                <textarea
                                    value={userProfile.address}
                                    onChange={(e) => handleInputChange('address', e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Budget & Alerts Tab */}
            {activeTab === 'budget' && (
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border dark:border-gray-700">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Budget Preferences</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Monthly Budget Limit (₹)
                            </label>
                            <input
                                type="number"
                                value={userProfile.monthlyBudget}
                                onChange={(e) => handleInputChange('monthlyBudget', parseFloat(e.target.value) || '')}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="50000"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Alert Threshold (%)
                            </label>
                            <input
                                type="number"
                                min="1"
                                max="100"
                                value={userProfile.budgetAlertThreshold}
                                onChange={(e) => handleInputChange('budgetAlertThreshold', parseFloat(e.target.value) || 80)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="80"
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Get notified when you reach this % of your budget</p>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-between items-center">
                        <div className="flex items-center justify-between w-full">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Budget Alerts</span>
                            <input 
                                type="checkbox" 
                                checked={userProfile.budgetAlerts}
                                onChange={(e) => toggleSetting('budgetAlerts', e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                            />
                        </div>
                    </div>
                    <div className="mt-4">
                        <button
                            onClick={async () => {
                                await saveProfile();
                                // create a notification when budget is saved
                                try {
                                    await axios.post('http://localhost:8080/api/v1/notifications', {
                                        title: 'Budget Settings Updated',
                                        message: `Monthly budget set to ₹${userProfile.monthlyBudget?.toLocaleString() || '0'} with ${userProfile.budgetAlertThreshold || 80}% alert threshold`,
                                        type: 'BUDGET_UPDATE'
                                    });
                                    setMessage('Budget updated and notification sent!');
                                } catch (error) {
                                    console.error('Notification error:', error);
                                }
                            }}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
                        >
                            <Save className="h-4 w-4 mr-2" />
                            Save Budget Settings
                        </button>
                    </div>
                </div>
            )}

            {/* Subscription Tab */}
            {activeTab === 'subscription' && (
                <SubscriptionManager userProfile={userProfile} setMessage={setMessage} setError={setError} />
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border dark:border-gray-700">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Password & Security</h3>
                        
                        {!showPasswordForm ? (
                            <button
                                onClick={() => setShowPasswordForm(true)}
                                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                            >
                                Change Password
                            </button>
                        ) : (
                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Current Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showCurrentPassword ? 'text' : 'password'}
                                            value={passwordForm.oldPassword}
                                            onChange={(e) => setPasswordForm(prev => ({ ...prev, oldPassword: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                        >
                                            {showCurrentPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showNewPassword ? 'text' : 'password'}
                                            value={passwordForm.newPassword}
                                            onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                        >
                                            {showNewPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                                <div className="flex space-x-3">
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                                    >
                                        Update Password
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowPasswordForm(false);
                                            setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
                                        }}
                                        className="bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                        
                        <div className="mt-6 pt-6 border-t dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-medium text-gray-900 dark:text-white">Two-Factor Authentication</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Add an extra layer of security to your account</p>
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={userProfile.twoFactorEnabled}
                                    onChange={(e) => toggleSetting('twoFactorEnabled', e.target.checked)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border dark:border-gray-700">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Notification Preferences</h3>
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">Email Notifications</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Receive notifications via email</p>
                            </div>
                            <input 
                                type="checkbox" 
                                checked={userProfile.emailNotifications}
                                onChange={(e) => toggleSetting('emailNotifications', e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">Push Notifications</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Receive push notifications in the app</p>
                            </div>
                            <input 
                                type="checkbox" 
                                checked={userProfile.pushNotifications}
                                onChange={(e) => toggleSetting('pushNotifications', e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">Budget Alerts</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Get notified about budget thresholds</p>
                            </div>
                            <input 
                                type="checkbox" 
                                checked={userProfile.budgetAlerts}
                                onChange={(e) => toggleSetting('budgetAlerts', e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Settings;