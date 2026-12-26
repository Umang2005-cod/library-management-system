import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { 
  BookOpen, 
  Users, 
  BookMarked, 
  AlertCircle, 
  IndianRupee, 
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, activityRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/activity')
      ]);
      setStats(statsRes.data.data);
      setActivity(activityRes.data.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <Spinner fullPage size="lg" />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={fetchDashboardData} variant="secondary">
          <RefreshCw className="w-4 h-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Library control room</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
        </div>
        <p className="text-sm text-slate-500">Keep your collection moving.</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6">
        <StatCard 
          title="Total Books" 
          value={stats?.totalBooks || 0} 
          icon={BookOpen} 
          bgColor="bg-indigo-100" 
          textColor="text-indigo-600" 
        />
        {user?.role === 'admin' && (
          <StatCard 
            title="Total Members" 
            value={stats?.totalMembers || 0} 
            icon={Users} 
            bgColor="bg-purple-100" 
            textColor="text-purple-600" 
          />
        )}
        <StatCard 
          title="Issued Books" 
          value={stats?.currentlyIssuedBooks ?? 0} 
          icon={BookMarked} 
          bgColor="bg-blue-100" 
          textColor="text-blue-600" 
        />
        <StatCard 
          title="Overdue Books" 
          value={stats?.overdueBooks ?? 0} 
          icon={AlertCircle} 
          bgColor="bg-red-100" 
          textColor="text-red-600" 
        />
        <StatCard 
          title="Fines This Month" 
          value={`₹${stats?.totalFinesCollectedThisMonth ?? 0}`} 
          icon={IndianRupee} 
          bgColor="bg-green-100" 
          textColor="text-green-600" 
        />
        <StatCard 
          title="Unpaid Fines" 
          value={`₹${stats?.totalUnpaidFines ?? 0}`} 
          icon={AlertTriangle} 
          bgColor="bg-orange-100" 
          textColor="text-orange-600" 
        />
      </div>

      <div className="soft-panel bg-white rounded-xl border border-slate-200/80 overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50">
          <h2 className="text-lg font-semibold text-slate-900">Recent Activity</h2>
          <p className="text-sm text-slate-500 mt-1">The latest movement in your library.</p>
        </div>
        
        {activity.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {activity.map((item, index) => (
              <li key={index} className="stagger-item px-6 py-4 flex items-center transition-colors hover:bg-slate-50">
                <div className={`w-2 h-2 rounded-full mr-4 ${item.type === 'issue' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">
                    <span className="font-medium">"{item.bookTitle || item.book?.title || 'Unknown book'}"</span> 
                    {' '}{item.type === 'issue' ? 'issued to' : 'returned by'}{' '}
                    <span className="font-medium">{item.memberName || item.member?.name || 'Unknown member'}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{item.timeAgo || 'Recently'}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-6 py-8 text-center text-gray-500">
            No recent activity found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
