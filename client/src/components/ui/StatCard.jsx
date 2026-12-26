import React from 'react';

const StatCard = ({ title, value, icon: Icon, bgColor, textColor, subtitle }) => {
  return (
    <div className="stagger-item group bg-white rounded-xl shadow-sm p-5 flex items-start border border-slate-200/80 hover:-translate-y-1 hover:shadow-xl hover:border-indigo-200 transition-all duration-300">
      <div className={`p-3 rounded-xl ${bgColor} ${textColor} mr-4 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}>
        <Icon className="w-6 h-6" strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        {subtitle && (
          <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
