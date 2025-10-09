

// client/src/components/business/BusinessPlanView.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from "@clerk/clerk-react";

import { 
  X, 
  Download, 
  Share2, 
  TrendingUp, 
  DollarSign, 
  Target,
  Users,
  AlertTriangle,
  CheckCircle,
  Calendar,
  MapPin,
  Briefcase,
  BarChart3,
  PieChart,
  LineChart,
  ExternalLink,
  Loader,
  Award,
  Building2,
  FileText,
  ArrowRight,
  Sparkles,
  Megaphone,
  MessageCircle,
  ImageIcon,
  Mail,
  Package,
  Palette
} from 'lucide-react';
import { 
  LineChart as RechartsLine, 
  Line, 
  BarChart as RechartsBar,
  Bar,
  PieChart as RechartsPie,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

export default function BusinessPlanView({ plan, onClose }) {
  const [matchedSchemes, setMatchedSchemes] = useState([]);
  const [loadingSchemes, setLoadingSchemes] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [showSchemes, setShowSchemes] = useState(false);
  
  // Marketing states
  const [showMarketing, setShowMarketing] = useState(false);
  const [loadingMarketing, setLoadingMarketing] = useState(false);
  const [marketingContent, setMarketingContent] = useState(null);
  const [selectedMarketingType, setSelectedMarketingType] = useState('social_media');

  // Mentor states
  const [showMentors, setShowMentors] = useState(false);
  const [loadingMentors, setLoadingMentors] = useState(false);
  const [matchedMentors, setMatchedMentors] = useState([]);

  if (!plan) return null;

  // Colors for charts
  const COLORS = ['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'];

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate totals
  const totalRevenue = plan.financialProjections?.monthlyProjections?.reduce(
    (sum, month) => sum + (month.revenue || 0), 0
  ) || 0;

  const totalExpenses = plan.financialProjections?.monthlyProjections?.reduce(
    (sum, month) => sum + (month.expenses || 0), 0
  ) || 0;

  const totalProfit = totalRevenue - totalExpenses;
  const roi = plan.financialProjections?.roi || 0;
  const breakEvenMonth = plan.financialProjections?.breakEvenMonth || 0;

  // Fetch matching schemes
  const handleFindSchemes = async () => {
    setLoadingSchemes(true);
    setShowSchemes(true);

    try {
      const token = await window.Clerk?.session?.getToken();
      
      const response = await fetch(`http://localhost:5001/api/finance/match-from-plan/${plan._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          category: 'General',
          hasGST: false,
          hasUdyam: false
        })
      });

      const data = await response.json();
      if (data.success) {
        setMatchedSchemes(data.data.matchedSchemes);
      } else {
        console.error('Error:', data.message);
      }
    } catch (error) {
      console.error('Error fetching schemes:', error);
    } finally {
      setLoadingSchemes(false);
    }
  };

  // Find Mentors
  const handleFindMentors = async () => {
    setLoadingMentors(true);
    setShowMentors(true);

    try {
      const token = await window.Clerk?.session?.getToken();
      
      const response = await fetch('http://localhost:5001/api/mentors/match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          businessPlanId: plan._id,
          topK: 5
        })
      });

      const data = await response.json();
      if (data.success) {
        setMatchedMentors(data.data.matches || []);
      } else {
        console.error('Error:', data.message);
      }
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setLoadingMentors(false);
    }
  };

  // Generate Marketing Content
  const handleGenerateMarketing = async (contentType) => {
    setLoadingMarketing(true);
    setShowMarketing(true);
    setSelectedMarketingType(contentType);

    try {
      const token = await window.Clerk?.session?.getToken();
      
      // Prepare business data from plan
      const businessData = {
        businessName: plan.businessName,
        businessIdea: plan.businessIdea,
        industry: plan.industry,
        location: plan.location,
        language: plan.language || 'hi',
        targetAudience: plan.marketAnalysis?.targetMarket || 'Local community',
        products: plan.productsServices?.map(p => p.name) || [],
        uniqueSellingPoints: plan.businessDescription?.uniqueSellingPoints || [],
        currentOffer: 'Grand Opening Special - Limited Time!',
        contact: '+91 98765 43210'
      };

      let endpoint = '';
      let requestBody = { businessData };

      // Set endpoint based on content type
      switch(contentType) {
        case 'social_media':
          endpoint = 'http://localhost:5001/api/marketing/social-media';
          requestBody.platform = 'instagram';
          requestBody.numberOfPosts = 5;
          break;
        case 'whatsapp':
          endpoint = 'http://localhost:5001/api/marketing/whatsapp';
          requestBody.messageType = 'all';
          break;
        case 'flyer':
          endpoint = 'http://localhost:5001/api/marketing/flyer';
          requestBody.flyerType = 'promotional';
          requestBody.size = 'A4';
          break;
        case 'branding':
          endpoint = 'http://localhost:5001/api/marketing/branding';
          break;
        case 'packaging':
          endpoint = 'http://localhost:5001/api/marketing/packaging';
          requestBody.productType = plan.productsServices?.[0]?.name || 'Product';
          break;
        default:
          endpoint = 'http://localhost:5001/api/marketing/social-media';
      }

      console.log('Generating marketing content:', contentType);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log('Marketing content generated:', data.data);
        setMarketingContent(data.data);
      } else {
        throw new Error(data.message || 'Failed to generate marketing content');
      }
    } catch (error) {
      console.error('Error generating marketing:', error);
      alert('Failed to generate marketing content. Please try again.');
    } finally {
      setLoadingMarketing(false);
    }
  };

  const getEligibilityColor = (status) => {
    const colors = {
      'Highly Eligible': 'bg-green-500/20 text-green-400 border-green-500/30',
      'Eligible': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'Partially Eligible': 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    };
    return colors[status] || 'bg-slate-500/20 text-slate-400 border-slate-500/30';
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen p-4 md:p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-t-2xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{plan.businessName}</h1>
                <p className="text-purple-100">{plan.industry} • {plan.language?.toUpperCase()}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Main Content */}
          <div className="bg-slate-900 rounded-b-2xl p-6 space-y-6">
            
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Initial Investment</span>
                  <DollarSign className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-white">
                  {formatCurrency(plan.financialProjections?.initialInvestment || 0)}
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-green-500/20 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Expected Profit (1yr)</span>
                  <TrendingUp className="w-5 h-5 text-green-400" />
                </div>
                <div className="text-2xl font-bold text-green-400">
                  {formatCurrency(totalProfit)}
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">ROI</span>
                  <Target className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-2xl font-bold text-blue-400">
                  {roi}%
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-orange-500/20 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Break-Even</span>
                  <Calendar className="w-5 h-5 text-orange-400" />
                </div>
                <div className="text-2xl font-bold text-orange-400">
                  Month {breakEvenMonth}
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-purple-400" />
                Executive Summary
              </h2>
              <p className="text-slate-300 leading-relaxed">
                {plan.executiveSummary || 'No executive summary available.'}
              </p>
            </div>

            {/* Business Idea */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-4">Business Idea</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                {plan.businessIdea}
              </p>
              {plan.location && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <MapPin className="w-4 h-4" />
                  <span>
                    {plan.location.village}, {plan.location.district}, {plan.location.state}
                  </span>
                </div>
              )}
            </div>

            {/* Business Description */}
            {plan.businessDescription && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-white mb-3">Vision</h3>
                  <p className="text-slate-300">{plan.businessDescription.vision}</p>
                </div>
                <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-white mb-3">Mission</h3>
                  <p className="text-slate-300">{plan.businessDescription.mission}</p>
                </div>
              </div>
            )}

            {/* Unique Selling Points */}
            {plan.businessDescription?.uniqueSellingPoints && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Unique Selling Points</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {plan.businessDescription.uniqueSellingPoints.map((usp, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300">{usp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Projections Chart */}
            {plan.financialProjections?.monthlyProjections && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <LineChart className="w-5 h-5 text-purple-400" />
                  12-Month Financial Projections
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsLine data={plan.financialProjections.monthlyProjections}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis 
                      dataKey="month" 
                      stroke="#94a3b8"
                      label={{ value: 'Month', position: 'insideBottom', offset: -5, fill: '#94a3b8' }}
                    />
                    <YAxis 
                      stroke="#94a3b8"
                      label={{ value: 'Amount (₹)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e293b', 
                        border: '1px solid #a855f7',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      name="Revenue"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="expenses" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      name="Expenses"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="profit" 
                      stroke="#a855f7" 
                      strokeWidth={2}
                      name="Profit"
                    />
                  </RechartsLine>
                </ResponsiveContainer>
              </div>
            )}

            {/* Cost Breakdown Pie Chart */}
            {plan.financialProjections?.costBreakdown && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-purple-400" />
                  Cost Breakdown
                </h2>
                <div className="grid md:grid-cols-2 gap-6 items-center">
                  <ResponsiveContainer width="100%" height={250}>
                    <RechartsPie>
                      <Pie
                        data={plan.financialProjections.costBreakdown}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.category}: ${entry.percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {plan.financialProjections.costBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1e293b', 
                          border: '1px solid #a855f7',
                          borderRadius: '8px'
                        }}
                      />
                    </RechartsPie>
                  </ResponsiveContainer>
                  <div className="space-y-3">
                    {plan.financialProjections.costBreakdown.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          ></div>
                          <span className="text-slate-300">{item.category}</span>
                        </div>
                        <span className="font-semibold text-white">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Market Analysis */}
            {plan.marketAnalysis && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-purple-400" />
                  Market Analysis
                </h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-white mb-2">Target Market</h3>
                    <p className="text-slate-300">{plan.marketAnalysis.targetMarket}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-2">Market Size</h3>
                    <p className="text-slate-300">{plan.marketAnalysis.marketSize}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-2">Competition</h3>
                    <p className="text-slate-300">{plan.marketAnalysis.competition}</p>
                  </div>
                  {plan.marketAnalysis.marketTrends && (
                    <div>
                      <h3 className="font-semibold text-white mb-2">Market Trends</h3>
                      <ul className="space-y-2">
                        {plan.marketAnalysis.marketTrends.map((trend, index) => (
                          <li key={index} className="flex items-start gap-2 text-slate-300">
                            <TrendingUp className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
                            {trend}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Marketing Strategy */}
            {plan.marketingStrategy && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Marketing Strategy</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-white mb-3">Marketing Channels</h3>
                    <div className="flex flex-wrap gap-2">
                      {plan.marketingStrategy.channels?.map((channel, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm"
                        >
                          {channel}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-2">Budget</h3>
                    <p className="text-2xl font-bold text-purple-400">
                      {formatCurrency(plan.marketingStrategy.budget || 0)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Risk Analysis */}
            {plan.riskAnalysis && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-red-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  Risk Analysis
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-white mb-3">Potential Risks</h3>
                    <ul className="space-y-2">
                      {plan.riskAnalysis.risks?.map((risk, index) => (
                        <li key={index} className="flex items-start gap-2 text-slate-300">
                          <AlertTriangle className="w-4 h-4 text-red-400 mt-1 flex-shrink-0" />
                          {risk}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-3">Mitigation Strategies</h3>
                    <ul className="space-y-2">
                      {plan.riskAnalysis.mitigationStrategies?.map((strategy, index) => (
                        <li key={index} className="flex items-start gap-2 text-slate-300">
                          <CheckCircle className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
                          {strategy}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Milestones */}
            {plan.milestones && plan.milestones.length > 0 && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Key Milestones</h2>
                <div className="space-y-4">
                  {plan.milestones.map((milestone, index) => (
                    <div 
                      key={index}
                      className="flex items-start gap-4 p-4 bg-slate-900/50 rounded-lg"
                    >
                      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white mb-1">{milestone.title}</h3>
                        <p className="text-sm text-slate-400 mb-2">{milestone.description}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Calendar className="w-4 h-4" />
                          Target: {new Date(milestone.targetDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons - WITH FIND MENTOR BUTTON */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <button className="py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2">
                <Download className="w-5 h-5" />
                Download PDF
              </button>
              <button className="py-3 bg-slate-700 text-white font-semibold rounded-xl hover:bg-slate-600 transition-all flex items-center justify-center gap-2">
                <Share2 className="w-5 h-5" />
                Share Plan
              </button>
              <button 
                onClick={handleFindSchemes}
                disabled={loadingSchemes}
                className="py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-green-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingSchemes ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Finding...
                  </>
                ) : (
                  <>
                    <DollarSign className="w-5 h-5" />
                    Find Schemes
                  </>
                )}
              </button>
              <button 
                onClick={handleFindMentors}
                disabled={loadingMentors}
                className="py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-orange-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingMentors ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Finding...
                  </>
                ) : (
                  <>
                    <Users className="w-5 h-5" />
                    Find Mentor
                  </>
                )}
              </button>
              <button 
                onClick={() => handleGenerateMarketing('social_media')}
                disabled={loadingMarketing}
                className="py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingMarketing ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Megaphone className="w-5 h-5" />
                    Marketing Assistant
                  </>
                )}
              </button>
            </div>

            {/* FINANCING SCHEMES SECTION */}
            {showSchemes && (
              <div className="space-y-6 pt-6 border-t border-slate-700">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                        Recommended Financing Schemes
                        {matchedSchemes.length > 0 && (
                          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
                            {matchedSchemes.length} MATCHES
                          </span>
                        )}
                      </h2>
                      <p className="text-slate-400 mb-4">
                        Based on your business plan, we've analyzed government schemes and financing options that match your requirements.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 text-sm rounded-full flex items-center gap-1">
                          <Award className="w-4 h-4" />
                          AI-Powered Matching
                        </span>
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 text-sm rounded-full flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          Government Verified
                        </span>
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 text-sm rounded-full flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          Free Service
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Loading State */}
                {loadingSchemes && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <Loader className="w-12 h-12 text-green-400 animate-spin mx-auto mb-4" />
                      <p className="text-slate-400">Analyzing your business plan...</p>
                      <p className="text-sm text-slate-500">Matching with 15+ schemes</p>
                    </div>
                  </div>
                )}

                {/* Schemes List */}
                {!loadingSchemes && matchedSchemes.length > 0 && (
                  <div className="space-y-4">
                    {matchedSchemes.map((scheme, index) => (
                      <div 
                        key={index}
                        className="bg-slate-800/50 backdrop-blur-sm border border-green-500/20 rounded-xl p-6 hover:border-green-500/40 transition-all cursor-pointer"
                        onClick={() => setSelectedScheme(selectedScheme?.schemeId === scheme.schemeId ? null : scheme)}
                      >
                        {/* Scheme Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">
                                #{index + 1}
                              </div>
                              <div>
                                <h3 className="text-xl font-bold text-white">{scheme.schemeName}</h3>
                                <p className="text-sm text-slate-400">{scheme.provider}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className={`px-3 py-1 border rounded-full text-sm font-semibold ${getEligibilityColor(scheme.eligibilityStatus)}`}>
                              {scheme.eligibilityStatus}
                            </div>
                            <div className="text-2xl font-bold text-green-400">
                              {scheme.matchScore.toFixed(1)}/10
                            </div>
                          </div>
                        </div>

                        {/* Recommendation Reason */}
                        <div className="mb-4 p-4 bg-green-500/5 border border-green-500/20 rounded-lg">
                          <p className="text-sm text-slate-300 flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                            <span><strong className="text-green-400">Why this matches:</strong> {scheme.recommendationReason}</span>
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <button className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2">
                            <FileText className="w-4 h-4" />
                            View Details
                          </button>
                          <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2">
                            <ExternalLink className="w-4 h-4" />
                            Apply
                          </button>
                        </div>

                        {/* Expanded Details */}
                        {selectedScheme?.schemeId === scheme.schemeId && (
                          <div className="mt-4 pt-4 border-t border-green-500/20 space-y-3">
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-slate-500 mb-1">Max Loan Amount</p>
                                <p className="text-lg font-semibold text-white">₹10,00,000</p>
                              </div>
                              <div>
                                <p className="text-sm text-slate-500 mb-1">Interest Rate</p>
                                <p className="text-lg font-semibold text-white">8-12%</p>
                              </div>
                              <div>
                                <p className="text-sm text-slate-500 mb-1">Repayment Period</p>
                                <p className="text-lg font-semibold text-white">5-7 years</p>
                              </div>
                              <div>
                                <p className="text-sm text-slate-500 mb-1">Subsidy</p>
                                <p className="text-lg font-semibold text-green-400">15-35%</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* No Schemes Found */}
                {!loadingSchemes && matchedSchemes.length === 0 && (
                  <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center">
                    <AlertTriangle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">No Schemes Found</h3>
                    <p className="text-slate-400 mb-6">
                      We couldn't find any matching schemes for your business plan.
                    </p>
                    <button 
                      onClick={handleFindSchemes}
                      className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all"
                    >
                      Try Again
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* MENTOR MATCHING SECTION */}
            {showMentors && (
              <div className="space-y-6 pt-6 border-t border-slate-700">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                        Recommended Mentors
                        {matchedMentors.length > 0 && (
                          <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-xs font-semibold rounded-full">
                            {matchedMentors.length} MATCHES
                          </span>
                        )}
                      </h2>
                      <p className="text-slate-400 mb-4">
                        AI-matched mentors with relevant expertise to guide your business journey.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1 bg-orange-500/10 text-orange-400 text-sm rounded-full flex items-center gap-1">
                          <Award className="w-4 h-4" />
                          AI-Powered Matching
                        </span>
                        <span className="px-3 py-1 bg-orange-500/10 text-orange-400 text-sm rounded-full flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          Verified Mentors
                        </span>
                        <span className="px-3 py-1 bg-orange-500/10 text-orange-400 text-sm rounded-full flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          Free Service
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Loading State */}
                {loadingMentors && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <Loader className="w-12 h-12 text-orange-400 animate-spin mx-auto mb-4" />
                      <p className="text-slate-400">Finding perfect mentors for you...</p>
                      <p className="text-sm text-slate-500">Analyzing expertise and experience</p>
                    </div>
                  </div>
                )}

                {/* Mentors List */}
                {!loadingMentors && matchedMentors.length > 0 && (
                  <div className="space-y-4">
                    {matchedMentors.map((match, index) => (
                      <div 
                        key={index}
                        className="bg-slate-800/50 backdrop-blur-sm border border-orange-500/20 rounded-xl p-6 hover:border-orange-500/40 transition-all"
                      >
                        {/* Mentor Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                              {match.mentor.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-white mb-1">{match.mentor.name}</h3>
                              <p className="text-slate-400 mb-2">{match.mentor.industry} • {match.mentor.experienceYears} years exp</p>
                              <div className="flex flex-wrap gap-2 mb-3">
                                {match.mentor.expertise.map((exp, i) => (
                                  <span key={i} className="px-2 py-1 bg-orange-500/10 text-orange-400 text-xs rounded-full">
                                    {exp}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="text-3xl font-bold text-orange-400">
                              {match.matchScore}%
                            </div>
                            <div className="flex items-center gap-1 text-yellow-400">
                              <Award className="w-4 h-4" />
                              <span className="text-sm">{match.mentor.rating}/5</span>
                            </div>
                          </div>
                        </div>

                        {/* Match Reasoning */}
                        <div className="mb-4 p-4 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                          <p className="text-sm text-slate-300 flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
                            <span><strong className="text-orange-400">Why this mentor:</strong> {match.reasoning}</span>
                          </p>
                        </div>

                        {/* Mentor Stats */}
                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                            <p className="text-2xl font-bold text-white">{match.mentor.menteeCount}</p>
                            <p className="text-xs text-slate-400">Mentees</p>
                          </div>
                          <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                            <p className="text-2xl font-bold text-green-400">{match.mentor.successRate}%</p>
                            <p className="text-xs text-slate-400">Success Rate</p>
                          </div>
                          <div className="text-center p-3 bg-slate-700/50 rounded-lg">
                            <p className="text-sm font-bold text-blue-400">{match.mentor.languages?.join(', ')}</p>
                            <p className="text-xs text-slate-400">Languages</p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <button className="flex-1 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2">
                            <Users className="w-4 h-4" />
                            Connect with Mentor
                          </button>
                          <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2">
                            <ExternalLink className="w-4 h-4" />
                            View Profile
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* No Mentors Found */}
                {!loadingMentors && matchedMentors.length === 0 && (
                  <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center">
                    <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">No Mentors Found</h3>
                    <p className="text-slate-400 mb-6">
                      We couldn't find any matching mentors for your business plan.
                    </p>
                    <button 
                      onClick={handleFindMentors}
                      className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-all"
                    >
                      Try Again
                    </button>
                  </div>
                )}
              </div>
            )}

           {/* MARKETING ASSISTANT SECTION */}
{showMarketing && (
    <div className="space-y-6 pt-6 border-t border-slate-700">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              AI Marketing Assistant
              <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-full">
                POWERED BY AI
              </span>
            </h2>
            <p className="text-slate-400 mb-4">
              Generate professional marketing content in your local language for social media, WhatsApp, flyers, and more.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-sm rounded-full flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                Multi-language Support
              </span>
              <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-sm rounded-full flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                Culturally Relevant
              </span>
              <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-sm rounded-full flex items-center gap-1">
                <Award className="w-4 h-4" />
                Professional Quality
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Marketing Type Selector */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          onClick={() => handleGenerateMarketing('social_media')}
          disabled={loadingMarketing}
          className={`p-4 rounded-xl border-2 transition-all ${
            selectedMarketingType === 'social_media'
              ? 'bg-blue-500/20 border-blue-500 text-blue-400'
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-blue-500/50'
          } disabled:opacity-50`}
        >
          <Megaphone className="w-6 h-6 mx-auto mb-2" />
          <p className="text-xs font-semibold">Social Media</p>
        </button>

        <button
          onClick={() => handleGenerateMarketing('whatsapp')}
          disabled={loadingMarketing}
          className={`p-4 rounded-xl border-2 transition-all ${
            selectedMarketingType === 'whatsapp'
              ? 'bg-green-500/20 border-green-500 text-green-400'
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-green-500/50'
          } disabled:opacity-50`}
        >
          <MessageCircle className="w-6 h-6 mx-auto mb-2" />
          <p className="text-xs font-semibold">WhatsApp</p>
        </button>

        <button
          onClick={() => handleGenerateMarketing('flyer')}
          disabled={loadingMarketing}
          className={`p-4 rounded-xl border-2 transition-all ${
            selectedMarketingType === 'flyer'
              ? 'bg-purple-500/20 border-purple-500 text-purple-400'
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-purple-500/50'
          } disabled:opacity-50`}
        >
          <FileText className="w-6 h-6 mx-auto mb-2" />
          <p className="text-xs font-semibold">Flyer</p>
        </button>

        <button
          onClick={() => handleGenerateMarketing('branding')}
          disabled={loadingMarketing}
          className={`p-4 rounded-xl border-2 transition-all ${
            selectedMarketingType === 'branding'
              ? 'bg-pink-500/20 border-pink-500 text-pink-400'
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-pink-500/50'
          } disabled:opacity-50`}
        >
          <Palette className="w-6 h-6 mx-auto mb-2" />
          <p className="text-xs font-semibold">Branding</p>
        </button>

        <button
          onClick={() => handleGenerateMarketing('packaging')}
          disabled={loadingMarketing}
          className={`p-4 rounded-xl border-2 transition-all ${
            selectedMarketingType === 'packaging'
              ? 'bg-orange-500/20 border-orange-500 text-orange-400'
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-orange-500/50'
          } disabled:opacity-50`}
        >
          <Package className="w-6 h-6 mx-auto mb-2" />
          <p className="text-xs font-semibold">Packaging</p>
        </button>

        <button
          onClick={() => handleGenerateMarketing('sms')}
          disabled={loadingMarketing}
          className={`p-4 rounded-xl border-2 transition-all ${
            selectedMarketingType === 'sms'
              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-cyan-500/50'
          } disabled:opacity-50`}
        >
          <Mail className="w-6 h-6 mx-auto mb-2" />
          <p className="text-xs font-semibold">SMS</p>
        </button>
      </div>

      {/* Loading State */}
      {loadingMarketing && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Generating marketing content...</p>
            <p className="text-sm text-slate-500">This may take a few seconds</p>
          </div>
        </div>
      )}

      {/* Marketing Content Display */}
      {!loadingMarketing && marketingContent && (
        <div className="space-y-4">
          {/* Social Media Posts */}
          {selectedMarketingType === 'social_media' && marketingContent.posts && (
            <div className="space-y-4">
              {marketingContent.posts.map((post, index) => (
                <div key={index} className="bg-slate-800/50 border border-blue-500/20 rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      Post #{index + 1}
                      <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                        {post.platform || 'Instagram'}
                      </span>
                    </h3>
                    <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-all">
                      Copy
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Headline:</p>
                      <p className="text-white font-semibold">{post.headline}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Content:</p>
                      <p className="text-slate-300 whitespace-pre-line">{post.content}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Call to Action:</p>
                      <p className="text-green-400 font-semibold">{post.cta}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Hashtags:</p>
                      <div className="flex flex-wrap gap-2">
                        {post.hashtags?.map((tag, i) => (
                          <span key={i} className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Image Suggestion:</p>
                      <p className="text-slate-400 text-sm italic">{post.imageSuggestion}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* WhatsApp Messages */}
          {selectedMarketingType === 'whatsapp' && marketingContent.messages && (
            <div className="space-y-4">
              {marketingContent.messages.map((message, index) => (
                <div key={index} className="bg-slate-800/50 border border-green-500/20 rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      {message.type === 'status' ? '📱 Status Update' : 
                       message.type === 'personal' ? '💬 Personal Message' : 
                       '👥 Group Message'}
                    </h3>
                    <button className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-all">
                      Copy
                    </button>
                  </div>
                  
                  <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-4">
                    <pre className="text-slate-300 whitespace-pre-wrap font-sans">{message.content}</pre>
                  </div>
                  
                  {message.characterCount && (
                    <p className="text-xs text-slate-500 mt-2">
                      Character count: {message.characterCount}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Flyer Content */}
          {selectedMarketingType === 'flyer' && marketingContent.headline && (
            <div className="bg-slate-800/50 border border-purple-500/20 rounded-xl p-6">
              <div className="flex items-start justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Flyer Content</h3>
                <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all">
                  Download Design
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="text-center p-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg">
                  <h2 className="text-3xl font-bold text-white mb-2">{marketingContent.headline}</h2>
                  <p className="text-lg text-purple-300">{marketingContent.subheadline}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold text-white mb-2">Key Features:</h4>
                  <ul className="space-y-2">
                    {marketingContent.features?.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                  <p className="text-orange-400 font-bold text-lg text-center">
                    {marketingContent.promotionalOffer}
                  </p>
                </div>
                
                <div>
                  <h4 className="font-semibold text-white mb-2">Contact Information:</h4>
                  <div className="text-slate-300 space-y-1">
                    <p>📞 {marketingContent.contactSection?.phone}</p>
                    <p>📍 {marketingContent.contactSection?.address}</p>
                    <p>🕐 {marketingContent.contactSection?.timings}</p>
                  </div>
                </div>
                
                <div className="text-center">
                  <p className="text-xl font-bold text-purple-400 italic">
                    "{marketingContent.tagline}"
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Branding Suggestions */}
          {selectedMarketingType === 'branding' && marketingContent.brandName && (
            <div className="space-y-4">
              <div className="bg-slate-800/50 border border-pink-500/20 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Brand Name Suggestions</h3>
                <div className="grid md:grid-cols-3 gap-3 mb-4">
                  {marketingContent.brandName.suggestions?.map((name, i) => (
                    <div key={i} className="p-3 bg-pink-500/10 border border-pink-500/30 rounded-lg text-center">
                      <p className="text-lg font-bold text-white">{name}</p>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-slate-400">{marketingContent.brandName.reasoning}</p>
              </div>

              <div className="bg-slate-800/50 border border-pink-500/20 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Tagline Options</h3>
                <div className="space-y-2">
                  {marketingContent.tagline?.options?.map((tag, i) => (
                    <div key={i} className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-white italic">"{tag}"</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-800/50 border border-pink-500/20 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Color Palette</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div 
                      className="w-full h-20 rounded-lg mb-2"
                      style={{ backgroundColor: marketingContent.colorPalette?.primary }}
                    ></div>
                    <p className="text-sm text-slate-400 text-center">Primary</p>
                    <p className="text-xs text-slate-500 text-center">{marketingContent.colorPalette?.primary}</p>
                  </div>
                  <div>
                    <div 
                      className="w-full h-20 rounded-lg mb-2"
                      style={{ backgroundColor: marketingContent.colorPalette?.secondary }}
                    ></div>
                    <p className="text-sm text-slate-400 text-center">Secondary</p>
                    <p className="text-xs text-slate-500 text-center">{marketingContent.colorPalette?.secondary}</p>
                  </div>
                  <div>
                    <div 
                      className="w-full h-20 rounded-lg mb-2"
                      style={{ backgroundColor: marketingContent.colorPalette?.accent }}
                    ></div>
                    <p className="text-sm text-slate-400 text-center">Accent</p>
                    <p className="text-xs text-slate-500 text-center">{marketingContent.colorPalette?.accent}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-400 mt-4">{marketingContent.colorPalette?.reasoning}</p>
              </div>
            </div>
          )}

          {/* Packaging Ideas */}
          {selectedMarketingType === 'packaging' && marketingContent.primaryPackaging && (
            <div className="space-y-4">
              <div className="bg-slate-800/50 border border-orange-500/20 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Primary Packaging</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500 mb-2">Materials:</p>
                    <ul className="space-y-1">
                      {marketingContent.primaryPackaging.materials?.map((mat, i) => (
                        <li key={i} className="text-slate-300 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {mat}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-2">Estimated Cost:</p>
                    <p className="text-2xl font-bold text-orange-400">
                      {marketingContent.primaryPackaging.estimatedCost}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-slate-500 mb-2">Design Concept:</p>
                  <p className="text-slate-300">{marketingContent.primaryPackaging.design}</p>
                </div>
              </div>

              {marketingContent.sustainabilityFeatures && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    🌱 Sustainability Features
                  </h3>
                  <div className="space-y-2">
                    <p className="text-slate-300">
                      <strong className="text-green-400">Eco-friendly Materials:</strong>{' '}
                      {marketingContent.sustainabilityFeatures.ecoFriendlyMaterials?.join(', ')}
                    </p>
                    <p className="text-slate-300">
                      <strong className="text-green-400">Biodegradability:</strong>{' '}
                      {marketingContent.sustainabilityFeatures.biodegradability}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )}
</div>
</div>
</div>
</div>
);
}