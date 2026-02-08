import { useAuth } from '../../contexts/AuthContext';

const AdminTest = () => {
    const { user } = useAuth();

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold text-red-600 mb-4">Admin Dashboard Test</h1>
            <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">User Information:</h2>
                <pre className="bg-gray-100 p-4 rounded">
                    {JSON.stringify(user, null, 2)}
                </pre>
                
                <div className="mt-4">
                    <p><strong>User Role:</strong> {user?.role || 'Not loaded'}</p>
                    <p><strong>Is Admin:</strong> {user?.role === 'ADMIN' ? 'Yes' : 'No'}</p>
                </div>

                <div className="mt-6">
                    <h3 className="text-lg font-semibold mb-2">Quick Links:</h3>
                    <div className="space-x-4">
                        <a href="/admin/dashboard" className="text-blue-600 hover:underline">Dashboard</a>
                        <a href="/admin/users" className="text-blue-600 hover:underline">Users</a>
                        <a href="/admin/banks" className="text-blue-600 hover:underline">Banks</a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminTest;