import React, { useState, useEffect } from 'react';
import { Ban, CheckCircle } from 'lucide-react';
import { adminAPI } from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await adminAPI.getUsers();
      setUsers(response.data.data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await adminAPI.toggleUserStatus(id);
      loadUsers();
      toast.success('User status updated');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="py-20"><Loader size="lg" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Users</h1>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-200 dark:border-gray-700">
            <tr className="text-left">
              <th className="pb-3 font-medium">Name</th>
              <th className="pb-3 font-medium">Email</th>
              <th className="pb-3 font-medium">Joined</th>
              <th className="pb-3 font-medium">Purchases</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-3 font-medium">{user.name}</td>
                <td className="py-3">{user.email}</td>
                <td className="py-3">{format(new Date(user.createdAt), 'MMM dd, yyyy')}</td>
                <td className="py-3">{user.purchasedProducts?.length || 0}</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded text-sm ${user.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {user.isActive ? 'Active' : 'Blocked'}
                  </span>
                </td>
                <td className="py-3">
                  <button onClick={() => handleToggleStatus(user._id)} className={`p-2 rounded ${user.isActive ? 'hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600' : 'hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600'}`}>
                    {user.isActive ? <Ban size={16} /> : <CheckCircle size={16} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;
