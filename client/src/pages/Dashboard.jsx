// client/src/pages/Dashboard.jsx
import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UserButton, useUser } from '@clerk/clerk-react';
import { 
  Target, 
  TrendingUp, 
  Users, 
  Sparkles, 
  Bell, 
  Search, 
  BarChart3, 
  MessageSquare, 
  FileText, 
  Globe,
  LayoutDashboard,
  DollarSign,
  Leaf,
  ShoppingCart,
  UserCircle,
  Shield
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useUser();
  const location = useLocation();

  // Navigation items
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Business Plan', path: '/business-plan', icon: <FileText className="w-5 h-5" /> },
    { name: 'Finance', path: '/finance', icon: <DollarSign className="w-5 h-5" /> },
    { name: 'Marketing', path: '/marketing', icon: <MessageSquare className="w-5 h-5" /> },
    { name: 'Community', path: '/community', icon: <Users className="w-5 h-5" /> },
    { name: 'Sustainability', path: '/sustainability', icon: <Leaf className="w-5 h-5" /> },
    { name: 'Marketplace', path: '/marketplace', icon: <ShoppingCart className="w-5 h-5" /> },
    { name: 'Mentors', path: '/mentors', icon: <UserCircle className="w-5 h-5" /> },
    { name: 'Analytics', path: '/analytics', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  // Sync user to MongoDB on dashboard load
  useEffect(() => {
    const syncUserToDatabase = async () => {
      if (!user) return;

      try {
        const response = await fetch('http://localhost:5001/api/users/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            clerkId: user.id,
            email: user.primaryEmailAddress?.emailAddress || user.emailAddresses[0]?.emailAddress,
            firstName: user.firstName,
            lastName: user.lastName,
            profileImage: user.imageUrl
          })
        });

        const data = await response.json();
        
        if (data.isNew) {
          console.log('✅ New user synced to database!');
        } else {
          console.log('✅ User already in database, updated info');
        }
      } catch (error) {
        console.error('❌ Failed to sync user:', error);
      }
    };

    syncUserToDatabase();
  }, [user]);

  const stats = [
    { label: "Business Plans", value: "3", icon: <FileText className="w-6 h-6" />, color: "from-purple-500 to-pink-500" },
    { label: "Funding Matched", value: "₹2.5L", icon: <TrendingUp className="w-6 h-6" />, color: "from-blue-500 to-cyan-500" },
    { label: "Community Members", value: "150+", icon: <Users className="w-6 h-6" />, color: "from-green-500 to-emerald-500" },
    { label: "AI Insights", value: "12", icon: <Sparkles className="w-6 h-6" />, color: "from-orange-500 to-red-500" }
  ];

  const quickActions = [
    { title: "Generate Business Plan", icon: <FileText className="w-8 h-8" />, color: "from-purple-500 to-pink-500", path: "/business-plan" },
    { title: "Find Funding", icon: <TrendingUp className="w-8 h-8" />, color: "from-blue-500 to-cyan-500", path: "/finance" },
    { title: "Create Marketing Content", icon: <MessageSquare className="w-8 h-8" />, color: "from-green-500 to-emerald-500", path: "/marketing" },
    { title: "Connect to Marketplace", icon: <Globe className="w-8 h-8" />, color: "from-orange-500 to-red-500", path: "/marketplace" },
    { title: "View Analytics", icon: <BarChart3 className="w-8 h-8" />, color: "from-indigo-500 to-purple-500", path: "/analytics" },
    { title: "Ask AI Mentor", icon: <Sparkles className="w-8 h-8" />, color: "from-pink-500 to-rose-500", path: "/mentors" }
  ];

  const recentActivity = [
    { title: "Business Plan Generated", desc: "Dairy farming expansion plan", time: "2 hours ago", color: "purple" },
    { title: "Funding Match Found", desc: "PM-KISAN scheme eligible", time: "5 hours ago", color: "green" },
    { title: "Marketing Content Created", desc: "WhatsApp campaign in Hindi", time: "1 day ago", color: "blue" },
    { title: "Mentor Connected", desc: "Rajesh Kumar accepted request", time: "2 days ago", color: "orange" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-slate-900/95 backdrop-blur-lg border-r border-purple-500/20">
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center space-x-3 p-6 border-b border-purple-500/20">
            <div className="relative w-10 h-10 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/50">
              <Target className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              RuralPreneur
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {item.icon}
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-purple-500/20">
            <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg">
              <UserButton afterSignOutUrl="/" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user?.firstName || 'User'}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {user?.primaryEmailAddress?.emailAddress}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900/95 backdrop-blur-lg border-b border-purple-500/20 sticky top-0 z-50">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Mobile Logo */}
              <div className="flex lg:hidden items-center space-x-3">
                <div className="relative w-10 h-10 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/50">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                  RuralPreneur
                </span>
              </div>

              {/* Search */}
              <div className="hidden md:flex flex-1 max-w-xl lg:mx-8">
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-purple-500/20 rounded-lg text-slate-300 placeholder-slate-500 focus:outline-none focus:border-purple-500/50 transition-colors"
                  />
                </div>
              </div>

              {/* Right Side */}
              <div className="flex items-center space-x-4">
                <button className="relative p-2 text-slate-400 hover:text-purple-400 transition-colors">
                  <Bell className="w-6 h-6" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-pink-500 rounded-full"></span>
                </button>
                <div className="lg:hidden">
                  <UserButton afterSignOutUrl="/" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome back, {user?.firstName || 'Entrepreneur'}! 👋
            </h1>
            <p className="text-slate-400">
              Here's what's happening with your business today
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <div key={index} className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/50 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                    {stat.icon}
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {quickActions.map((action, index) => (
                <Link
                  key={index}
                  to={action.path}
                  className="group bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/20 transition-all hover:-translate-y-1"
                >
                  <div className={`w-16 h-16 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center text-white mb-4 mx-auto shadow-lg group-hover:scale-110 transition-transform`}>
                    {action.icon}
                  </div>
                  <div className="text-sm text-slate-300 text-center font-medium">
                    {action.title}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 space-y-4">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-4 p-4 bg-slate-900/50 rounded-xl hover:bg-slate-900/70 transition-colors"
                  >
                    <div className={`w-2 h-2 mt-2 rounded-full bg-${activity.color}-500`}></div>
                    <div className="flex-1">
                      <div className="font-semibold text-white mb-1">{activity.title}</div>
                      <div className="text-sm text-slate-400">{activity.desc}</div>
                    </div>
                    <div className="text-xs text-slate-500">{activity.time}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendations */}
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">AI Recommendations</h2>
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 space-y-4">
                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <Sparkles className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-white text-sm mb-1">
                        Expand Your Market
                      </div>
                      <div className="text-xs text-slate-400">
                        Your dairy products have high demand in nearby cities. Consider ONDC integration.
                      </div>
                    </div>
                  </div>
                  <button className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all">
                    Learn More
                  </button>
                </div>

                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-xl p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <TrendingUp className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-white text-sm mb-1">
                        New Funding Available
                      </div>
                      <div className="text-xs text-slate-400">
                        NABARD subsidy scheme matching your business profile opened.
                      </div>
                    </div>
                  </div>
                  <button className="w-full py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all">
                    Apply Now
                  </button>
                </div>

                <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <Users className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-white text-sm mb-1">
                        Join Local Cooperative
                      </div>
                      <div className="text-xs text-slate-400">
                        5 dairy farmers near you forming a cooperative. Reduce costs by 30%.
                      </div>
                    </div>
                  </div>
                  <button className="w-full py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all">
                    Join Group
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}