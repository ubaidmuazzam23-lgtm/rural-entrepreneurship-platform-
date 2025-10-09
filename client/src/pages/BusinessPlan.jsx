// client/src/pages/BusinessPlan.jsx
import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { 
  Sparkles, 
  Mic, 
  FileText, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Target,
  ChevronRight,
  Download,
  Edit,
  Share2,
  Loader,
  MicOff,
  AlertCircle,
  Eye,
  X,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import BusinessPlanView from '../components/business/BusinessPlanView';

export default function BusinessPlan() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('create');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [businessPlans, setBusinessPlans] = useState([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    businessName: '',
    industry: '',
    businessIdea: '',
    initialInvestment: '',
    language: 'en',
    location: {
      village: '',
      district: '',
      state: ''
    }
  });

  // Voice recording
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);

  // Fetch business plans when switching to "My Plans" tab
  useEffect(() => {
    if (activeTab === 'myplans') {
      fetchBusinessPlans();
    }
  }, [activeTab]);

  // Fetch all business plans
  const fetchBusinessPlans = async () => {
    setIsLoadingPlans(true);
    try {
      const token = await window.Clerk?.session?.getToken();
      console.log('🔍 Fetching business plans...');

      const response = await fetch('http://localhost:5001/api/business/plans', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      console.log('📦 Response from backend:', data);

      if (data.success) {
        console.log('✅ Fetched business plans:', data.data);
        setBusinessPlans(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch plans');
      }
    } catch (err) {
      console.error('❌ Fetch plans error:', err);
      setError('Failed to load business plans');
    } finally {
      setIsLoadingPlans(false);
    }
  };

  // View plan details - NOW USING BusinessPlanView COMPONENT
  const viewPlan = async (planId) => {
    try {
      console.log('👁️ Viewing plan:', planId);
      
      const token = await window.Clerk?.session?.getToken();

      const response = await fetch(`http://localhost:5001/api/business/plans/${planId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      console.log('📋 Plan details response:', data);

      if (data.success) {
        console.log('✅ Plan loaded successfully');
        setSelectedPlan(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch plan details');
      }
    } catch (err) {
      console.error('❌ View plan error:', err);
      setError('Failed to load plan details');
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Start voice recording
  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/wav' });
        await handleVoiceSubmit(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setAudioChunks(chunks);
      setIsRecording(true);
      
      let time = 0;
      const timer = setInterval(() => {
        time += 1;
        setRecordingTime(time);
      }, 1000);
      
      recorder.timer = timer;

    } catch (err) {
      console.error('Microphone access error:', err);
      setError('Failed to access microphone. Please check permissions.');
    }
  };

  // Stop voice recording
  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      clearInterval(mediaRecorder.timer);
      setIsRecording(false);
      setRecordingTime(0);
    }
  };

  // Handle voice submission
  const handleVoiceSubmit = async (audioBlob) => {
    setIsGenerating(true);
    setError(null);

    try {
      const token = await window.Clerk?.session?.getToken();
      
      const formDataVoice = new FormData();
      formDataVoice.append('audio', audioBlob, 'recording.wav');
      formDataVoice.append('language', formData.language);
      formDataVoice.append('industry', formData.industry || 'Other');
      formDataVoice.append('initialInvestment', formData.initialInvestment || '50000');
      formDataVoice.append('location', JSON.stringify(formData.location));
      formDataVoice.append('duration', recordingTime);

      console.log('Sending voice data to backend...');

      const response = await fetch('http://localhost:5001/api/business/create-from-voice', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataVoice
      });

      const data = await response.json();

      if (data.success) {
        console.log('Business plan created:', data.data);
        setSuccess('Business plan created successfully!');
        setActiveTab('myplans');
      } else {
        throw new Error(data.message || 'Failed to create business plan');
      }

    } catch (err) {
      console.error('Voice submission error:', err);
      setError(err.message || 'Failed to process voice input');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle text form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);

    if (!formData.businessIdea || !formData.industry || !formData.initialInvestment) {
      setError('Please fill in all required fields');
      setIsGenerating(false);
      return;
    }

    try {
      const token = await window.Clerk?.session?.getToken();
      console.log('Sending business plan data:', formData);

      const response = await fetch('http://localhost:5001/api/business/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        console.log('Business plan created:', data.data);
        setSuccess('Business plan generated successfully! 🎉');
        setActiveTab('myplans');
        setFormData({
          businessName: '',
          industry: '',
          businessIdea: '',
          initialInvestment: '',
          language: 'en',
          location: { village: '', district: '', state: '' }
        });
      } else {
        throw new Error(data.message || 'Failed to create business plan');
      }

    } catch (err) {
      console.error('Submit error:', err);
      setError(err.message || 'Failed to generate business plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      {/* USE THE NEW BusinessPlanView COMPONENT */}
      {selectedPlan && (
        <BusinessPlanView 
          plan={selectedPlan} 
          onClose={() => setSelectedPlan(null)} 
        />
      )}

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/50">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">AI Business Plan Generator</h1>
                <p className="text-slate-400">Create comprehensive business plans with AI assistance</p>
              </div>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-300">{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-4 p-4 bg-green-500/10 border border-green-500/50 rounded-xl flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-green-400" />
                <span className="text-green-300">{success}</span>
              </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 bg-slate-800/50 backdrop-blur-sm p-2 rounded-xl border border-purple-500/20">
              <button
                onClick={() => setActiveTab('create')}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                  activeTab === 'create'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                Create New Plan
              </button>
              <button
                onClick={() => setActiveTab('myplans')}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                  activeTab === 'myplans'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                My Plans
              </button>
            </div>
          </div>

          {/* Create New Plan */}
          {activeTab === 'create' && (
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Left Column - Input Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Input Method Selection */}
                <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl border border-purple-500/20">
                  <h2 className="text-xl font-bold text-white mb-4">Choose Input Method</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm border-2 border-purple-500/50 rounded-xl">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-3 mx-auto">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-white mb-1 text-center">Text Input</h3>
                      <p className="text-sm text-slate-400 text-center">Fill the form below</p>
                    </div>
                    
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={isGenerating}
                      className="group p-6 bg-slate-800/50 backdrop-blur-sm border-2 border-purple-500/20 rounded-xl hover:border-purple-500/50 transition-all disabled:opacity-50"
                    >
                      <div className={`w-12 h-12 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-slate-700'} rounded-lg flex items-center justify-center mb-3 mx-auto group-hover:scale-110 transition-transform`}>
                        {isRecording ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-purple-400" />}
                      </div>
                      <h3 className="font-semibold text-white mb-1 text-center">
                        {isRecording ? `Recording... ${recordingTime}s` : 'Voice Input'}
                      </h3>
                      <p className="text-sm text-slate-400 text-center">
                        {isRecording ? 'Click to stop' : 'Speak in your language'}
                      </p>
                    </button>
                  </div>
                </div>

                {/* Business Details Form */}
                <form onSubmit={handleSubmit} className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl border border-purple-500/20">
                  <h2 className="text-xl font-bold text-white mb-6">Business Details</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">
                        Business Name
                      </label>
                      <input
                        type="text"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        placeholder="e.g., Fresh Dairy Products"
                        className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">
                        Industry *
                      </label>
                      <select 
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                      >
                        <option value="">Select Industry</option>
                        <option value="Agriculture">Agriculture</option>
                        <option value="Handicrafts">Handicrafts</option>
                        <option value="Food & Beverage">Food & Beverage</option>
                        <option value="Retail">Retail</option>
                        <option value="Services">Services</option>
                        <option value="Manufacturing">Manufacturing</option>
                        <option value="Tourism">Tourism</option>
                        <option value="Technology">Technology</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">
                        Business Idea *
                      </label>
                      <textarea
                        name="businessIdea"
                        value={formData.businessIdea}
                        onChange={handleChange}
                        required
                        rows={4}
                        placeholder="Describe your business idea in detail..."
                        className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          Initial Investment (₹) *
                        </label>
                        <input
                          type="number"
                          name="initialInvestment"
                          value={formData.initialInvestment}
                          onChange={handleChange}
                          required
                          placeholder="50000"
                          className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          Language
                        </label>
                        <select 
                          name="language"
                          value={formData.language}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                        >
                          <option value="en">English</option>
                          <option value="hi">हिंदी (Hindi)</option>
                          <option value="ta">தமிழ் (Tamil)</option>
                          <option value="te">తెలుగు (Telugu)</option>
                          <option value="mr">मराठी (Marathi)</option>
                          <option value="bn">বাংলা (Bengali)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          Village/Town
                        </label>
                        <input
                          type="text"
                          name="location.village"
                          value={formData.location.village}
                          onChange={handleChange}
                          placeholder="Village name"
                          className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          District
                        </label>
                        <input
                          type="text"
                          name="location.district"
                          value={formData.location.district}
                          onChange={handleChange}
                          placeholder="District"
                          className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                          State
                        </label>
                        <input
                          type="text"
                          name="location.state"
                          value={formData.location.state}
                          onChange={handleChange}
                          placeholder="State"
                          className="w-full px-4 py-3 bg-slate-900/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      disabled={isGenerating || isRecording}
                      className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isGenerating ? (
                        <>
                          <Loader className="w-5 h-5 animate-spin" />
                          Generating Business Plan...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" />
                          Generate Business Plan with AI
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column - Features & Tips */}
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm p-6 rounded-2xl border border-purple-500/30">
                  <h3 className="text-lg font-bold text-white mb-4">What You'll Get:</h3>
                  <div className="space-y-3">
                    {[
                      { icon: <Target className="w-5 h-5" />, text: 'Executive Summary' },
                      { icon: <TrendingUp className="w-5 h-5" />, text: 'Market Analysis' },
                      { icon: <DollarSign className="w-5 h-5" />, text: 'Financial Projections' },
                      { icon: <Users className="w-5 h-5" />, text: 'Marketing Strategy' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-3 text-slate-300">
                        <div className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400">
                          {item.icon}
                        </div>
                        <span>{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl border border-purple-500/20">
                  <h3 className="text-lg font-bold text-white mb-4">💡 Quick Tips</h3>
                  <ul className="space-y-2 text-sm text-slate-400">
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                      <span>Be specific about your target market</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                      <span>Include realistic financial estimates</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                      <span>Mention your unique selling points</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                      <span>Consider local market conditions</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* My Plans Tab */}
          {activeTab === 'myplans' && (
            <div>
              {isLoadingPlans ? (
                <div className="flex items-center justify-center min-h-[400px]">
                  <Loader className="w-12 h-12 text-purple-500 animate-spin" />
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {businessPlans.map((plan) => (
                    <div key={plan._id} className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl border border-purple-500/20 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/20 transition-all group">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        <span className={`px-3 py-1 ${
                          plan.status === 'generated' ? 'bg-green-500/20 text-green-400' :
                          plan.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-blue-500/20 text-blue-400'
                        } text-xs font-semibold rounded-full capitalize`}>
                          {plan.status}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-bold text-white mb-2">
                        {plan.businessName || 'Untitled Business'}
                      </h3>
                      <p className="text-sm text-slate-400 mb-2">
                        {plan.industry} • Created {new Date(plan.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                        {plan.businessIdea}
                      </p>
                      <div className="text-xs text-slate-500 mb-4">
                        Investment: ₹{plan.financialProjections?.initialInvestment?.toLocaleString()}
                      </div>

                      <div className="flex gap-2">
                        <button 
                          onClick={() => viewPlan(plan._id)}
                          className="flex-1 py-2 px-3 bg-purple-500/20 text-purple-300 text-sm font-semibold rounded-lg hover:bg-purple-500/30 transition-all flex items-center justify-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                        <button className="flex-1 py-2 px-3 bg-slate-700/50 text-slate-300 text-sm font-semibold rounded-lg hover:bg-slate-700 transition-all flex items-center justify-center gap-1">
                          <Download className="w-4 h-4" />
                          Export
                        </button>
                        <button className="py-2 px-3 bg-slate-700/50 text-slate-300 text-sm font-semibold rounded-lg hover:bg-slate-700 transition-all">
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => setActiveTab('create')}
                    className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm p-6 rounded-2xl border-2 border-dashed border-purple-500/30 hover:border-purple-500/50 transition-all flex flex-col items-center justify-center min-h-[280px] group"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-lg font-semibold text-white mb-1">Create New Plan</p>
                    <p className="text-sm text-slate-400">Start with AI assistance</p>
                  </button>

                  {businessPlans.length === 0 && (
                    <div className="md:col-span-2 lg:col-span-2 flex items-center justify-center min-h-[280px]">
                      <div className="text-center">
                        <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 mb-4">No business plans yet.</p>
                        <button
                          onClick={() => setActiveTab('create')}
                          className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
                        >
                          Create Your First Plan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}