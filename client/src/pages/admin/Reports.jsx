import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Download, BarChart2, Book, AlertTriangle } from 'lucide-react';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [topBooks, setTopBooks] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const [topBooksRes, overdueRes, statsRes] = await Promise.all([
          api.get('/reports/top-books'),
          api.get('/reports/overdue'),
          api.get('/reports/monthly-stats')
        ]);
        setTopBooks(topBooksRes.data.data || []);
        setOverdue(overdueRes.data.data || []);
        setStats(statsRes.data.data || []);
      } catch (error) {
        toast.error('Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExportOverdue = async () => {
    try {
      const response = await api.get('/reports/overdue-csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'overdue_books.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Export failed');
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  };

  if (loading) {
    return <Spinner fullPage size="lg" />;
  }

  // Calculate max borrow count for bar visual
  const maxBorrows = topBooks.length > 0 ? Math.max(...topBooks.map(b => b.borrowCount || 0)) : 1;
  const maxIssues = stats.length > 0 ? Math.max(...stats.map(s => s.issued || 0)) : 1;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>

      {/* 1. Top Books */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center">
          <Book className="w-5 h-5 text-indigo-600 mr-2" />
          <h2 className="text-lg font-medium text-gray-900">Top 5 Most Borrowed Books</h2>
        </div>
        <div className="p-6">
          {topBooks.length > 0 ? (
            <div className="space-y-4">
              {topBooks.map((book, idx) => (
                <div key={book._id || idx} className="flex items-center">
                  <div className="w-8 text-center font-bold text-gray-400">#{idx + 1}</div>
                  <div className="flex-1 ml-4">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{book.title}</span>
                      <span className="text-sm text-gray-500">{book.borrowCount} borrows</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-indigo-600 h-2 rounded-full" 
                        style={{ width: `${(book.borrowCount / maxBorrows) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center">No data available.</p>
          )}
        </div>
      </div>

      {/* 2. Overdue Books */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            <h2 className="text-lg font-medium text-gray-900">Currently Overdue Books</h2>
          </div>
          <Button size="sm" variant="secondary" onClick={handleExportOverdue}>
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
        </div>
        <div className="overflow-x-auto">
          {overdue.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days Overdue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Fine</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {overdue.map((tx) => (
                  <tr key={tx._id || tx.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{tx.member?.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tx.book?.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(tx.dueDate)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">{tx.daysOverdue}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{tx.expectedFine?.toFixed(2) || '0.00'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-6 text-center text-gray-500">No overdue books at the moment.</div>
          )}
        </div>
      </div>

      {/* 3. Monthly Statistics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center">
          <BarChart2 className="w-5 h-5 text-green-600 mr-2" />
          <h2 className="text-lg font-medium text-gray-900">Monthly Statistics (Last 6 Months)</h2>
        </div>
        <div className="p-6 overflow-x-auto">
          {stats.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase w-1/2">Issues Trend</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Issues</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Returns</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.map((stat, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{stat.month}</td>
                    <td className="px-4 py-3 w-1/2">
                      <div className="w-full bg-gray-100 rounded-sm h-4 flex overflow-hidden">
                        <div className="bg-blue-400 h-full" style={{ width: `${(stat.issued / maxIssues) * 100}%` }}></div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 text-right">{stat.issued}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 text-right">{stat.returned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 text-center">No statistical data available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
