import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#64748B'];

const CategoryChart = ({ categories = [], currency = '₹' }) => {
  if (!categories || categories.length === 0) {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-soft border border-slate-100 text-center text-slate-400">
        <p className="text-sm font-medium">No spending history recorded yet for this month.</p>
      </div>
    );
  }

  const chartData = categories.map((c) => ({
    name: c.category,
    amount: c.amount,
    percentage: c.percentage,
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl text-xs font-semibold">
          <p className="font-bold text-emerald-400">{data.name}</p>
          <p>
            {currency}{data.amount.toLocaleString()} ({data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Donut Pie Chart */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80">
        <h3 className="text-base font-bold text-slate-900 mb-1">Category Distribution</h3>
        <p className="text-xs text-slate-500 mb-4">Percentage breakdown of grocery spending</p>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={90}
                paddingAngle={4}
                dataKey="amount"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
          {chartData.map((entry, index) => (
            <div key={entry.name} className="flex items-center space-x-1.5 text-xs font-medium text-slate-600">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span>
                {entry.name} ({entry.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bar Chart Breakdown */}
      <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/80">
        <h3 className="text-base font-bold text-slate-900 mb-1">Spend by Category</h3>
        <p className="text-xs text-slate-500 mb-4">Total amount spent per category ({currency})</p>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                width={85}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="amount" radius={[0, 10, 10, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`bar-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default CategoryChart;
