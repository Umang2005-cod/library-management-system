import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { DollarSign, CheckCircle } from 'lucide-react';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';

const Fines = () => {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all'); // all, unpaid, paid
  
  const fetchFines = async () => {
    setLoading(true);
    try {
      const res = await api.get('/fines');
      setFines(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load fines');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFines();
  }, []);

  const handlePay = async (id) => {
    try {
      await api.put(`/fines/${id}/pay`);
      toast.success('Fine marked as paid');
      fetchFines();
    } catch (error) {
      toast.error('Failed to mark fine as paid');
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  };

  const filteredFines = fines.filter(fine => {
    if (tab === 'unpaid') return !fine.finePaid && fine.fineAmount > 0;
    if (tab === 'paid') return fine.finePaid;
    return fine.fineAmount > 0; // only show transactions that have fines
  });

  const totalUnpaid = fines
    .filter(f => !f.finePaid && f.fineAmount > 0)
    .reduce((sum, f) => sum + (f.fineAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Fines Management</h1>
        <div className="bg-red-50 border border-red-200 px-4 py-2 rounded-lg flex items-center shadow-sm">
          <DollarSign className="w-5 h-5 text-red-600 mr-2" />
          <span className="text-red-800 font-medium">Total Unpaid: ₹{totalUnpaid.toFixed(2)}</span>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px px-4" aria-label="Tabs">
            <button
              onClick={() => setTab('all')}
              className={`${tab === 'all' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm transition-colors`}
            >
              All Fines
            </button>
            <button
              onClick={() => setTab('unpaid')}
              className={`${tab === 'unpaid' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm transition-colors`}
            >
              Unpaid
            </button>
            <button
              onClick={() => setTab('paid')}
              className={`${tab === 'paid' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm transition-colors`}
            >
              Paid
            </button>
          </nav>
        </div>
        
        {loading ? (
          <Spinner size="lg" />
        ) : filteredFines.length === 0 ? (
          <EmptyState 
            icon={CheckCircle} 
            title={`No ${tab === 'all' ? '' : tab} fines`} 
            description={tab === 'unpaid' ? "Great! There are no unpaid fines." : "No fine records found."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredFines.map((fine) => (
                  <tr key={fine._id || fine.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {fine.member?.name || fine.memberName || 'Unknown member'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {fine.book?.title || fine.bookTitle || 'Unknown book'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(fine.transaction?.issueDate || fine.issueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(fine.transaction?.returnDate || fine.returnDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ₹{(fine.amount ?? fine.fineAmount ?? 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {fine.status === 'paid' || fine.finePaid ? (
                        <Badge variant="success">Paid on {formatDate(fine.paidDate || fine.finePaidDate)}</Badge>
                      ) : (
                        <Badge variant="warning">Unpaid</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {(fine.status === 'unpaid' || (!fine.finePaid && (fine.fineAmount > 0 || fine.amount > 0))) && (
                        <Button size="sm" onClick={() => handlePay(fine._id || fine.id)}>
                          Mark Paid
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Fines;
