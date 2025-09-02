'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Shield, Clock, Download, Eye, Users, Activity, FileText, TrendingUp , Upload } from 'lucide-react';

// Mock data for demonstration - in real app, this would come from your API
const mockStats = {
  totalFiles: 1247,
  totalDownloads: 3891,
  activeFiles: 234,
  expiredFiles: 1013,
  uniqueUsers: 567,
  storageUsed: '12.4 GB',
  averageFileSize: '9.2 MB',
  mostPopularFileType: 'PDF'
};

const fileTypeData = [
  { name: 'PDF', value: 35, color: '#8b5cf6' },
  { name: 'Images', value: 28, color: '#06b6d4' },
  { name: 'Documents', value: 20, color: '#10b981' },
  { name: 'Videos', value: 12, color: '#f59e0b' },
  { name: 'Other', value: 5, color: '#ef4444' }
];

const downloadTrendData = [
  { time: '00:00', downloads: 45 },
  { time: '04:00', downloads: 23 },
  { time: '08:00', downloads: 78 },
  { time: '12:00', downloads: 124 },
  { time: '16:00', downloads: 156 },
  { time: '20:00', downloads: 89 },
];

const securityMetrics = [
  { metric: 'Encryption Success', value: '99.9%', color: 'text-green-400' },
  { metric: 'Auto-Delete Rate', value: '100%', color: 'text-blue-400' },
  { metric: 'Zero Breaches', value: '∞ Days', color: 'text-purple-400' },
  { metric: 'Uptime', value: '99.8%', color: 'text-cyan-400' }
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [realTimeData, setRealTimeData] = useState({
    currentUsers: 23,
    filesUploaded: 156,
    dataTransferred: '2.3 GB'
  });

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        currentUsers: prev.currentUsers + Math.floor(Math.random() * 3 - 1),
        filesUploaded: prev.filesUploaded + Math.floor(Math.random() * 2),
        dataTransferred: (parseFloat(prev.dataTransferred) + Math.random() * 0.1).toFixed(1) + ' GB'
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "text-blue-400" }: any) => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700 hover:border-gray-600 transition-all duration-300"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium">{title}</p>
          <p className={`text-2xl font-bold ${color} mt-1`}>{value}</p>
          {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 ${color.replace('text-', 'bg-').replace('-400', '-600/20')} rounded-lg flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Security Analytics Dashboard
          </h1>
          <p className="text-gray-300">Real-time monitoring of Azure SecureVault operations</p>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="bg-gray-800/30 backdrop-blur-lg rounded-xl p-1 inline-flex border border-gray-700">
            {['overview', 'security', 'analytics'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Real-time Status Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-4 mb-8 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400">System Status: </span>
              <span className="text-green-400 font-semibold">Operational</span>
            </div>
            <div className="flex items-center space-x-8 text-sm">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-blue-400" />
                <span className="text-gray-400">Active Users:</span>
                <span className="text-white font-semibold">{realTimeData.currentUsers}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Upload className="w-4 h-4 text-green-400" />
                <span className="text-gray-400">Files Today:</span>
                <span className="text-white font-semibold">{realTimeData.filesUploaded}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-purple-400" />
                <span className="text-gray-400">Data Transferred:</span>
                <span className="text-white font-semibold">{realTimeData.dataTransferred}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={FileText}
                title="Total Files"
                value={mockStats.totalFiles.toLocaleString()}
                subtitle="All time uploads"
                color="text-blue-400"
              />
              <StatCard
                icon={Download}
                title="Total Downloads"
                value={mockStats.totalDownloads.toLocaleString()}
                subtitle="Secure transfers"
                color="text-green-400"
              />
              <StatCard
                icon={Clock}
                title="Active Files"
                value={mockStats.activeFiles.toLocaleString()}
                subtitle="Currently accessible"
                color="text-purple-400"
              />
              <StatCard
                icon={Shield}
                title="Security Score"
                value="AAA+"
                subtitle="Military grade"
                color="text-cyan-400"
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* File Types Distribution */}
              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <Eye className="w-5 h-5 text-blue-400" />
                  <span>File Types Distribution</span>
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={fileTypeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {fileTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Download Trends */}
              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  <span>Download Trends (24h)</span>
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={downloadTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="downloads" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Security Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {securityMetrics.map((metric, index) => (
                <StatCard
                  key={index}
                  icon={Shield}
                  title={metric.metric}
                  value={metric.value}
                  color={metric.color}
                />
              ))}
            </div>

            {/* Security Events */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Activity className="w-5 h-5 text-red-400" />
                <span>Recent Security Events</span>
              </h3>
              <div className="space-y-4">
                {[
                  { time: '2 minutes ago', event: 'File auto-deleted after expiry', type: 'success' },
                  { time: '15 minutes ago', event: 'Encryption key rotated successfully', type: 'info' },
                  { time: '1 hour ago', event: 'Download limit reached - file removed', type: 'warning' },
                  { time: '3 hours ago', event: 'Failed download attempt with invalid key', type: 'error' },
                ].map((event, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-700/30 rounded-lg">
                    <div className={`w-2 h-2 rounded-full ${
                      event.type === 'success' ? 'bg-green-400' :
                      event.type === 'info' ? 'bg-blue-400' :
                      event.type === 'warning' ? 'bg-yellow-400' : 'bg-red-400'
                    }`}></div>
                    <div className="flex-1">
                      <p className="text-white text-sm">{event.event}</p>
                      <p className="text-gray-400 text-xs">{event.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Usage Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold mb-4">Storage Usage</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Used Storage</span>
                    <span className="text-white font-semibold">{mockStats.storageUsed}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                  </div>
                  <div className="text-sm text-gray-400">68% of allocated storage used</div>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg. Upload Time</span>
                    <span className="text-green-400">2.3s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg. Download Time</span>
                    <span className="text-blue-400">1.8s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Success Rate</span>
                    <span className="text-purple-400">99.9%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg. File Size</span>
                    <span className="text-cyan-400">{mockStats.averageFileSize}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Custom CSS */}
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
}