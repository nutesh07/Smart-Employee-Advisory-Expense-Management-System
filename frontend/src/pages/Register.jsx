import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Building2, Sparkles, ArrowRight } from 'lucide-react';
import axios from 'axios';

const Register = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4 relative overflow-hidden">
           
            <div className="absolute inset-0">
                <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
                <div className="absolute top-3/4 right-1/4 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000"></div>
                <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-4000"></div>
            </div>

            <div className="relative z-10 w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl mb-6 shadow-2xl">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-800 mb-2 tracking-tight">
                        Join <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">Smart</span>
                    </h1>
                    <p className="text-gray-600 text-lg">Employee Management System</p>
                </div>

                {/* Registration Options */}
                <div className="backdrop-blur-xl bg-white/80 rounded-3xl p-8 shadow-2xl border border-white/50">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Choose Account Type</h2>
                        <p className="text-gray-600">Select how you want to join our platform</p>
                    </div>

                    <div className="space-y-4">
                        <Link
                            to="/register/user"
                            className="group relative w-full flex items-center justify-between p-6 bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200 rounded-2xl shadow-sm hover:shadow-lg hover:border-green-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-300 transform hover:scale-105"
                        >
                            <div className="flex items-center">
                                <div className="flex-shrink-0 w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mr-4">
                                    <User className="h-6 w-6 text-white" />
                                </div>
                                <div className="text-left">
                                    <div className="font-semibold text-green-800 text-lg">Register as User</div>
                                    <div className="text-sm text-green-600">Individual employee account</div>
                                </div>
                            </div>
                            <ArrowRight className="h-5 w-5 text-green-600 group-hover:translate-x-1 transition-transform duration-200" />
                        </Link>
                        
                        <Link
                            to="/register/bank"
                            className="group relative w-full flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-2xl shadow-sm hover:shadow-lg hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 transform hover:scale-105"
                        >
                            <div className="flex items-center">
                                <div className="flex-shrink-0 w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mr-4">
                                    <Building2 className="h-6 w-6 text-white" />
                                </div>
                                <div className="text-left">
                                    <div className="font-semibold text-blue-800 text-lg">Register as Bank</div>
                                    <div className="text-sm text-blue-600">Financial institution account</div>
                                </div>
                            </div>
                            <ArrowRight className="h-5 w-5 text-blue-600 group-hover:translate-x-1 transition-transform duration-200" />
                        </Link>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                        <p className="text-gray-600 text-sm">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-200 hover:underline">
                                Sign in here
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-gray-500 text-sm">© 2026 Smart EMS. All rights reserved.</p>
                </div>
            </div>
        </div>
    );
};

export default Register;