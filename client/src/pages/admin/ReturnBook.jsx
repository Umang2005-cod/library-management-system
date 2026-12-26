import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Search, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';

const ReturnBook = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [returnResult, setReturnResult] = useState(null);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/transactions/active');
      const transactionData = Array.isArray(res.data.data) ? res.data.data : [];
      setTransactions(transactionData.map((transaction) => ({
        ...transaction,
        member: transaction.member || transaction.userId,
        book: transaction.book || transaction.bookId
      })));
    } catch (error) {
      toast.error('Failed to load active transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleOpenReturn = (tx) => {
    setSelectedTx(tx);
    setReturnModalOpen(true);
  };

  const handleReturn = async () => {
    setSubmitting(true);
    try {
      const res = await api.post(`/transactions/return/${selectedTx._id || selectedTx.id}`);
      setReturnResult(res.data.data);
      setReturnModalOpen(false);
      setResultModalOpen(true);
      fetchTransactions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to return book');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayFine = async () => {
    try {
      await api.put(`/fines/${returnResult.fine._id || returnResult.fine.id}/pay`);
      toast.success('Fine marked as paid');
      setResultModalOpen(false);
    } catch (error) {
      toast.error('Failed to pay fine');
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  };

  // Client-side filtering
  const filteredTransactions = transactions.filter(tx => 
    (tx.member?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
    (tx.book?.title || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Return Book</h1>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Search by member name or book title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <Spinner size="lg" />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState 
          icon={RotateCcw} 
          title="No active transactions" 
          description={searchQuery ? "No matching records found." : "There are currently no books issued out."}
        />
      ) : (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions.map((tx) => (
                  <tr key={tx._id || tx.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {tx.member?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {tx.book?.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(tx.issueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(tx.dueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {tx.isOverdue ? (
                        <Badge variant="danger">{tx.daysOverdue} days overdue</Badge>
                      ) : (
                        <Badge variant="success">{tx.daysRemaining} days left</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button size="sm" onClick={() => handleOpenReturn(tx)}>
                        Return
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Return Confirmation Modal */}
      <Modal isOpen={returnModalOpen} onClose={() => setReturnModalOpen(false)} title="Confirm Return">
        <div className="space-y-4">
          <p>Are you sure you want to process the return for:</p>
          <div className="bg-gray-50 p-3 rounded-md text-sm text-gray-700">
            <p><strong>Book:</strong> {selectedTx?.book?.title}</p>
            <p><strong>Member:</strong> {selectedTx?.member?.name}</p>
          </div>
          
          {selectedTx?.isOverdue && (
            <div className="bg-red-50 p-3 rounded-md flex items-start text-sm text-red-700">
              <AlertTriangle className="w-5 h-5 mr-2 flex-shrink-0" />
              <p>This book is {selectedTx.daysOverdue} days overdue. A fine will be generated upon return.</p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setReturnModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleReturn} loading={submitting}>Confirm Return</Button>
          </div>
        </div>
      </Modal>

      {/* Return Result Modal */}
      <Modal isOpen={resultModalOpen} onClose={() => setResultModalOpen(false)} title="Return Processed">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Book Returned Successfully</h3>
          
          <div className="bg-gray-50 p-4 rounded-md text-sm text-gray-700 text-left">
            <p className="mb-2"><strong>Return Date:</strong> {formatDate(returnResult?.transaction?.returnDate || new Date())}</p>
            {returnResult?.fine ? (
              <div className="mt-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded">
                <p className="font-bold mb-1">Fine Generated: ₹{returnResult.fine.amount}</p>
                <p className="text-xs">For {returnResult.fine.daysOverdue} days overdue</p>
              </div>
            ) : (
              <p className="text-green-600 font-medium mt-2">No fine. Book returned on time.</p>
            )}
          </div>

          <div className="flex flex-col space-y-2 pt-4">
            {returnResult?.fine && (
              <Button variant="primary" onClick={handlePayFine}>
                Mark Fine as Paid
              </Button>
            )}
            <Button variant="secondary" onClick={() => setResultModalOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ReturnBook;
