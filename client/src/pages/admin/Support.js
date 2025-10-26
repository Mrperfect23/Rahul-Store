import React, { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';
import { supportAPI } from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const Support = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const response = await supportAPI.getTickets();
      setTickets(response.data.data);
    } catch (error) {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="py-20"><Loader size="lg" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Support Tickets</h1>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-200 dark:border-gray-700">
            <tr className="text-left">
              <th className="pb-3 font-medium">Ticket #</th>
              <th className="pb-3 font-medium">Subject</th>
              <th className="pb-3 font-medium">User</th>
              <th className="pb-3 font-medium">Category</th>
              <th className="pb-3 font-medium">Priority</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket._id} className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-3 font-medium">{ticket.ticketNumber}</td>
                <td className="py-3">{ticket.subject}</td>
                <td className="py-3">{ticket.user?.name}</td>
                <td className="py-3 capitalize">{ticket.category}</td>
                <td className="py-3 capitalize">{ticket.priority}</td>
                <td className="py-3">
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded text-sm capitalize">
                    {ticket.status}
                  </span>
                </td>
                <td className="py-3">{format(new Date(ticket.createdAt), 'MMM dd, yyyy')}</td>
                <td className="py-3">
                  <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                    <Eye size={16} />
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

export default Support;
