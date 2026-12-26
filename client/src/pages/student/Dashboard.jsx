import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Search, DollarSign, Clock, CheckCircle } from 'lucide-react';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';
import StatCard from '../../components/ui/StatCard';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [txRes, finesRes] = await Promise.all([
          api.get('/transactions/my'),
          api.get('/fines/my')
        ]);
        setTransactions(txRes.data.data || []);
        setFines(finesRes.data.data || []);
      } catch (error) {
        console.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  };

  if (loading) {
    return <Spinner fullPage size="lg" />;
  }

  const unpaidFinesTotal = fines
    .filter(f => !f.finePaid && f.fineAmount > 0)
    .reduce((sum, f) => sum + (f.fineAmount || 0), 0);

  const activeBooks = transactions.filter(tx => tx.status === 'active');

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name.split(' ')[0]}!</h1>
          <div className="mt-1 flex items-center">
            <span className="text-sm text-gray-500 mr-2">Member ID:</span>
            <Badge variant="default">{user?.memberId || 'N/A'}</Badge>
          </div>
        </div>
        
        <form onSubmit={handleSearch} className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm shadow-sm"
            placeholder="Search for books to read..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="hidden"></button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard 
          title="Currently Borrowed" 
          value={activeBooks.length} 
          icon={BookOpen} 
          bgColor="bg-indigo-100" 
          textColor="text-indigo-600" 
        />
        <StatCard 
          title="Unpaid Fines" 
          value={`₹${unpaidFinesTotal.toFixed(2)}`} 
          icon={DollarSign} 
          bgColor={unpaidFinesTotal > 0 ? "bg-red-100" : "bg-green-100"} 
          textColor={unpaidFinesTotal > 0 ? "text-red-600" : "text-green-600"} 
          subtitle={unpaidFinesTotal === 0 ? "All clear!" : "Please pay at the front desk"}
        />
      </div>

      {/* Section 1: Currently Issued Books */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center">
          <Clock className="w-5 h-5 text-indigo-600 mr-2" />
          <h2 className="text-lg font-medium text-gray-900">My Borrowed Books</h2>
        </div>
        
        {activeBooks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activeBooks.map((tx) => (
                  <tr key={tx._id || tx.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-8 bg-gray-200 rounded flex items-center justify-center overflow-hidden">
                          {tx.book?.coverImageUrl ? (
                            <img src={tx.book.coverImageUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <BookOpen className="h-4 w-4 text-gray-400" />
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{tx.book?.title}</div>
                          <div className="text-xs text-gray-500">{tx.book?.author}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(tx.issueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatDate(tx.dueDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {tx.isOverdue ? (
                        <Badge variant="danger">{tx.daysOverdue} days overdue</Badge>
                      ) : tx.daysRemaining <= 3 ? (
                        <Badge variant="warning">{tx.daysRemaining} days left</Badge>
                      ) : (
                        <Badge variant="success">{tx.daysRemaining} days left</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState 
            icon={BookOpen} 
            title="No books currently issued" 
            description="You don't have any active book loans right now. Go check out some books!"
            action={
              <button 
                onClick={() => navigate('/books')}
                className="mt-4 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
              >
                Browse Books
              </button>
            }
          />
        )}
      </div>

      {/* Section 2: Fine History */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center">
          <DollarSign className="w-5 h-5 text-gray-600 mr-2" />
          <h2 className="text-lg font-medium text-gray-900">Fine History</h2>
        </div>
        
        {fines.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {fines.map((fine) => (
                  <tr key={fine._id || fine.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {fine.book?.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(fine.transaction?.returnDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ₹{fine.amount?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {fine.status === 'paid' ? (
                        <Badge variant="success">Paid on {formatDate(fine.paidDate)}</Badge>
                      ) : (
                        <Badge variant="danger">Unpaid</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState 
            icon={CheckCircle} 
            title="No fines" 
            description="Keep returning books on time!"
          />
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
