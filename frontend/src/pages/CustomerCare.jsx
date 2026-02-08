import { Phone, Mail, MessageSquare } from 'lucide-react';

const CustomerCare = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Customer Care 24/7</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card text-center p-6">
                    <Phone className="h-10 w-10 text-primary-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">Call Us</h3>
                    <p className="text-gray-500 mt-2">Toll Free Number</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">1800-123-4567</p>
                </div>
                <div className="card text-center p-6">
                    <Mail className="h-10 w-10 text-primary-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">Email Us</h3>
                    <p className="text-gray-500 mt-2">For general support</p>
                    <p className="text-lg font-bold text-gray-900 mt-1">support@smartbank.com</p>
                </div>
                <div className="card text-center p-6">
                    <MessageSquare className="h-10 w-10 text-primary-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">Chat Support</h3>
                    <p className="text-gray-500 mt-2">Instant resolution</p>
                    <button className="mt-4 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">
                        Start Chat
                    </button>
                </div>
            </div>

            <div className="bg-white shadow sm:rounded-lg overflow-hidden mt-8">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Send us a message</h3>
                    <div className="mt-5 grid grid-cols-1 gap-y-6">
                        <div>
                            <label htmlFor="message" className="sr-only">Message</label>
                            <textarea id="message" name="message" rows="4" className="block w-full shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm border-gray-300 rounded-md" placeholder="How can we help you?"></textarea>
                        </div>
                        <div>
                            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                                Send Message
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerCare;
