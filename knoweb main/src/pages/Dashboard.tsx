import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Briefcase, 
  Package, 
  AlertCircle, 
  Loader2, 
  LogOut, 
  User, 
  Building2,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Crown,
  Check
} from 'lucide-react';
import { getMySubscribedSystems, type SystemAccessResponse } from '../services/subscriptionApi';

// All available systems in the platform
const ALL_AVAILABLE_SYSTEMS = ['GINUMA', 'INVENTORY', 'PIRISAHR', 'ALL_IN_ONE'];

// System metadata for display
const SYSTEM_INFO: Record<string, { 
  name: string; 
  description: string; 
  color: string; 
  icon: typeof Briefcase;
  features: string[];
  frontendUrl: string;
}> = {
  GINUMA: {
    name: 'Ginuma ERP',
    description: 'Complete business management solution with HR, Payroll, Accounting, and CRM capabilities.',
    color: 'from-blue-600 to-cyan-500',
    icon: Briefcase,
    features: ['Employee Management', 'Payroll Processing', 'Financial Accounting', 'Customer Relationship Management'],
    frontendUrl: 'http://localhost:5176'
  },
  INVENTORY: {
    name: 'Inventory System',
    description: 'Advanced warehouse and supply chain management with real-time stock tracking and order processing.',
    color: 'from-green-600 to-emerald-500',
    icon: Package,
    features: ['Stock Management', 'Warehouse Operations', 'Order Processing', 'Supplier Management'],
    frontendUrl: 'http://localhost:5174'
  },
  PIRISAHR: {
    name: 'PirisaHR',
    description: 'Comprehensive HR management system with employee records, attendance, and performance tracking.',
    color: 'from-purple-600 to-pink-500',
    icon: User,
    features: ['Employee Records', 'Attendance Tracking', 'Leave Management', 'Performance Reviews'],
    frontendUrl: 'http://localhost:5175'
  },
  ALL_IN_ONE: {
    name: 'All-in-One Suite',
    description: 'Complete integrated platform with all systems: Ginuma ERP, Inventory, and PirisaHR.',
    color: 'from-orange-600 to-red-500',
    icon: Sparkles,
    features: ['Full ERP Access', 'Complete Inventory Management', 'Comprehensive HR Suite', 'Unified Dashboard'],
    frontendUrl: 'http://localhost:5173'
  }
};

// Pricing packages for each system
type PricingTier = {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  isPopular?: boolean;
  buttonText: string;
};

const PRICING_PACKAGES: Record<string, PricingTier[]> = {
  GINUMA: [
    {
      name: 'Starter',
      price: '$29',
      period: 'per month',
      description: 'Perfect for small businesses just getting started',
      features: [
        'Up to 10 employees',
        'Basic payroll processing',
        'Simple accounting',
        'Email support',
        '5 GB storage'
      ],
      buttonText: 'Choose Starter'
    },
    {
      name: 'Business',
      price: '$79',
      period: 'per month',
      description: 'Ideal for growing companies',
      features: [
        'Up to 50 employees',
        'Advanced payroll & benefits',
        'Complete accounting suite',
        'Priority email & chat support',
        '50 GB storage',
        'Custom reports',
        'API access'
      ],
      isPopular: true,
      buttonText: 'Choose Business'
    },
    {
      name: 'Enterprise',
      price: '$199',
      period: 'per month',
      description: 'For large organizations with complex needs',
      features: [
        'Unlimited employees',
        'Full ERP capabilities',
        'Advanced analytics & BI',
        '24/7 phone & dedicated support',
        'Unlimited storage',
        'Custom integrations',
        'White-label options',
        'SLA guarantee'
      ],
      buttonText: 'Choose Enterprise'
    }
  ],
  INVENTORY: [
    {
      name: 'Basic',
      price: '$39',
      period: 'per month',
      description: 'Essential inventory management',
      features: [
        'Up to 500 products',
        '2 warehouse locations',
        'Basic stock tracking',
        'Order management',
        'Email support'
      ],
      buttonText: 'Choose Basic'
    },
    {
      name: 'Professional',
      price: '$99',
      period: 'per month',
      description: 'Advanced features for serious operations',
      features: [
        'Up to 5,000 products',
        '10 warehouse locations',
        'Real-time stock tracking',
        'Advanced order processing',
        'Barcode scanning',
        'Supplier management',
        'Priority support',
        '100 GB storage'
      ],
      isPopular: true,
      buttonText: 'Choose Professional'
    },
    {
      name: 'Enterprise',
      price: '$249',
      period: 'per month',
      description: 'Complete supply chain solution',
      features: [
        'Unlimited products',
        'Unlimited warehouses',
        'Multi-channel integration',
        'Advanced analytics',
        'Custom workflows',
        'API & webhooks',
        '24/7 dedicated support',
        'Unlimited storage'
      ],
      buttonText: 'Choose Enterprise'
    }
  ],
  PIRISAHR: [
    {
      name: 'Essentials',
      price: '$49',
      period: 'per month',
      description: 'Core HR management features',
      features: [
        'Up to 25 employees',
        'Employee records',
        'Attendance tracking',
        'Leave management',
        'Basic reporting'
      ],
      buttonText: 'Choose Essentials'
    },
    {
      name: 'Standard',
      price: '$129',
      period: 'per month',
      description: 'Comprehensive HR suite',
      features: [
        'Up to 100 employees',
        'Performance reviews',
        'Training management',
        'Document management',
        'Advanced analytics',
        'Mobile app access',
        'Priority support',
        'Custom workflows'
      ],
      isPopular: true,
      buttonText: 'Choose Standard'
    },
    {
      name: 'Premium',
      price: '$299',
      period: 'per month',
      description: 'Enterprise-grade HR platform',
      features: [
        'Unlimited employees',
        'Talent acquisition',
        'Succession planning',
        'Advanced compliance',
        'AI-powered insights',
        'Custom integrations',
        '24/7 dedicated support',
        'White-label options'
      ],
      buttonText: 'Choose Premium'
    }
  ],
  ALL_IN_ONE: [
    {
      name: 'Complete Starter',
      price: '$99',
      period: 'per month',
      description: 'All systems bundled for small teams',
      features: [
        'Ginuma ERP - Starter',
        'Inventory - Basic',
        'PirisaHR - Essentials',
        'Unified dashboard',
        'Cross-system reporting',
        'Email support'
      ],
      buttonText: 'Choose Complete'
    },
    {
      name: 'Complete Business',
      price: '$249',
      period: 'per month',
      description: 'Full suite for growing organizations',
      features: [
        'Ginuma ERP - Business',
        'Inventory - Professional',
        'PirisaHR - Standard',
        'Advanced analytics',
        'API access',
        'Priority support',
        'Custom integrations',
        'Save 20% vs individual plans'
      ],
      isPopular: true,
      buttonText: 'Choose Complete Business'
    },
    {
      name: 'Complete Enterprise',
      price: '$599',
      period: 'per month',
      description: 'Ultimate platform for enterprises',
      features: [
        'All Enterprise features',
        'Unlimited everything',
        'Dedicated account manager',
        '24/7 premium support',
        'Custom development',
        'White-label options',
        'SLA guarantee',
        'Save 35% vs individual plans'
      ],
      buttonText: 'Choose Complete Enterprise'
    }
  ]
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [systemData, setSystemData] = useState<SystemAccessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [upgradingSystem, setUpgradingSystem] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscribedSystems = async () => {
      try {
        // Get user details from localStorage (set during login)
        const userDetailsStr = localStorage.getItem('userDetails');

        if (!userDetailsStr) {
          setError('No user session found. Please log in.');
          setLoading(false);
          // Redirect to login after 2 seconds
          setTimeout(() => navigate('/login'), 2000);
          return;
        }

        const userDetails = JSON.parse(userDetailsStr);
        const orgId = userDetails?.orgId;

        if (!orgId) {
          setError('Organization ID not found. Please log in again.');
          setLoading(false);
          return;
        }

        // Fetch subscribed systems from API
        const response = await getMySubscribedSystems(orgId);
        setSystemData(response);

        // Check if account is blocked
        if (response.isBlocked) {
          setError(response.statusMessage);
        }
      } catch (err) {
        console.error('Error fetching subscribed systems:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to load your systems. Please try again later.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscribedSystems();
  }, [navigate]);

  const handleSystemLaunch = (systemCode: string, frontendUrl: string) => {
    // Get JWT token from localStorage
    const jwtToken = localStorage.getItem('token');
    
    if (!jwtToken) {
      alert('No authentication token found. Please log in again.');
      navigate('/login');
      return;
    }

    // Store token in sessionStorage for the target system to pick up
    sessionStorage.setItem('sso_token', jwtToken);
    
    // Store orgId and other user details for the target system
    const userDetailsStr = localStorage.getItem('userDetails');
    let ssoParams = `token=${encodeURIComponent(jwtToken)}`;
    
    if (userDetailsStr) {
      try {
        const userDetails = JSON.parse(userDetailsStr);
        sessionStorage.setItem('sso_orgId', userDetails.orgId?.toString() || '');
        
        // Add user details as URL parameters for SSO
        if (userDetails.orgId) ssoParams += `&orgId=${encodeURIComponent(userDetails.orgId)}`;
        if (userDetails.email) ssoParams += `&email=${encodeURIComponent(userDetails.email)}`;
        if (userDetails.role) ssoParams += `&role=${encodeURIComponent(userDetails.role)}`;
        if (userDetails.username) ssoParams += `&username=${encodeURIComponent(userDetails.username)}`;
      } catch (e) {
        console.warn('Failed to parse userDetails:', e);
      }
    }

    // Build the login URL with base path for systems that require it
    let loginPath = '/login';
    
    // Ginuma ERP uses /account as base public URL with SSO endpoint
    if (systemCode === 'GINUMA') {
      loginPath = '/account/sso-login';
    }

    // Open the login page with SSO token for seamless authentication
    const urlWithToken = `${frontendUrl}${loginPath}?${ssoParams}`;
    console.log('🚀 Launching system with SSO:', urlWithToken);
    window.open(urlWithToken, '_blank');
  };

  const handleLogout = () => {
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    navigate('/');
  };

  const handleUpgradeSystem = async (systemName: string) => {
    // Show browser confirmation
    const confirmed = window.confirm(
      `Are you sure you want to subscribe to ${SYSTEM_INFO[systemName]?.name || systemName}?\n\nThis will add the system to your active subscriptions.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpgradingSystem(systemName);

      // Get JWT token from localStorage
      const jwtToken = localStorage.getItem('token');
      if (!jwtToken) {
        alert('Authentication token not found. Please log in again.');
        navigate('/login');
        return;
      }

      // Get orgId from localStorage
      const userDetailsStr = localStorage.getItem('userDetails');
      if (!userDetailsStr) {
        alert('Session expired. Please log in again.');
        navigate('/login');
        return;
      }

      const userDetails = JSON.parse(userDetailsStr);
      const orgId = userDetails?.orgId;

      if (!orgId) {
        alert('Organization ID not found. Please log in again.');
        navigate('/login');
        return;
      }

      // Make POST request to upgrade endpoint with Authorization header
      const response = await axios.post(
        'http://localhost:8080/api/subscriptions/upgrade',
        {
          orgId: orgId,
          newSystem: systemName
        },
        {
          headers: {
            'Authorization': `Bearer ${jwtToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        // Show success message
        alert(`Successfully subscribed to ${SYSTEM_INFO[systemName]?.name || systemName}!`);
        
        // Reload the page to fetch updated subscriptions
        window.location.reload();
      } else {
        alert(`Failed to upgrade: ${response.data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      console.error('Error upgrading system:', err);
      
      // Handle 401 Unauthorized specifically
      if (err.response?.status === 401) {
        alert('Your session has expired. Please log in again.');
        localStorage.clear();
        sessionStorage.clear();
        navigate('/login');
        return;
      }
      
      const errorMessage = err.response?.data?.error || err.message || 'Failed to upgrade subscription';
      alert(`Error: ${errorMessage}`);
    } finally {
      setUpgradingSystem(null);
    }
  };

  // Calculate unsubscribed systems
  const unsubscribedSystems = ALL_AVAILABLE_SYSTEMS.filter(
    (system) => !systemData?.subscribedSystems?.includes(system)
  );

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-white text-xl font-medium">Loading your systems...</p>
          <p className="text-slate-400 mt-2">Please wait</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-8 max-w-md w-full border border-red-500/50">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white text-center mb-4">Access Issue</h2>
          <p className="text-slate-300 text-center mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // No systems available
  if (systemData && systemData.systemCount === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-8 max-w-md w-full border border-white/10">
          <XCircle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white text-center mb-4">No Systems Available</h2>
          <p className="text-slate-300 text-center mb-6">
            You don't have access to any systems yet. Please contact your administrator.
          </p>
          <button 
            onClick={handleLogout}
            className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 md:p-8">
      {/* Subtle Glowing Orbs Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] right-[15%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[20%] left-[10%] w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 md:p-8 mb-8 border border-white/10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Building2 className="w-8 h-8 text-blue-500" />
                {systemData?.companyName}
              </h1>
              <div className="flex items-center gap-2 text-slate-400">
                <User className="w-4 h-4" />
                <span>{systemData?.contactEmail}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Status Badge */}
              <div className={`px-4 py-2 rounded-xl font-semibold flex items-center gap-2 ${
                systemData?.isActive 
                  ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                  : systemData?.isBlocked 
                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                  : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
              }`}>
                {systemData?.isActive ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertCircle className="w-5 h-5" />
                )}
                <span>{systemData?.status}</span>
              </div>
              
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 border border-white/10"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
          
          {/* Status Message */}
          <div className="mt-4 p-4 bg-white/[0.03] rounded-lg border border-white/[0.08]">
            <p className="text-slate-300">{systemData?.statusMessage}</p>
          </div>
        </div>

        {/* Systems Grid */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            Your Active Systems
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {systemData?.subscribedSystems?.map((systemCode) => {
              const system = SYSTEM_INFO[systemCode];
              if (!system) return null;

              const Icon = system.icon;

              return (
                <div 
                  key={systemCode}
                  className="bg-white/5 backdrop-blur-md rounded-xl p-5 border border-white/10 hover:border-blue-500/50 transition-all duration-300 hover:transform hover:scale-[1.02] group"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${system.color} rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{system.name}</h3>
                      <p className="text-slate-500 text-xs">Active Subscription</p>
                    </div>
                  </div>

                  <p className="text-slate-400 text-sm mb-4 leading-relaxed">{system.description}</p>

                  <ul className="space-y-2 mb-5">
                    {system.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-slate-400 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleSystemLaunch(systemCode, system.frontendUrl)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 text-sm rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    Launch {system.name}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Available Upgrades Section - Pricing Tiers */}
        {unsubscribedSystems.length > 0 && (
          <div className="mb-8 space-y-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
                <Sparkles className="w-8 h-8 text-blue-500" />
                Available System Upgrades
              </h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                Choose the perfect plan for your needs. Upgrade anytime, no commitment required.
              </p>
            </div>

            {unsubscribedSystems.map((systemCode) => {
              const system = SYSTEM_INFO[systemCode];
              const pricingTiers = PRICING_PACKAGES[systemCode];
              
              if (!system || !pricingTiers) return null;

              const Icon = system.icon;

              return (
                <div key={systemCode} className="space-y-8">
                  {/* System Header */}
                  <div className="bg-white/[0.03] backdrop-blur-sm rounded-xl p-6 border border-white/[0.08]">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 bg-gradient-to-br ${system.color} rounded-lg flex items-center justify-center shadow-lg`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-white mb-1">{system.name} Packages</h3>
                        <p className="text-slate-400">{system.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Cards Grid */}
                  <div className="max-w-5xl mx-auto">
                    <div className="grid md:grid-cols-3 gap-5">
                      {pricingTiers.map((tier) => {
                        const isUpgrading = upgradingSystem === systemCode;
                        
                        return (
                          <div
                            key={tier.name}
                            className={`relative bg-slate-900 rounded-xl transition-all duration-300 hover:scale-[1.02] ${
                              tier.isPopular 
                                ? 'border-2 border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.15)]' 
                                : 'border border-white/10'
                            }`}
                          >
                            {/* Popular Badge */}
                            {tier.isPopular && (
                              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                <div className="bg-blue-500 text-white px-3 py-1 rounded-full font-semibold text-xs shadow-lg flex items-center gap-1.5">
                                  <Crown className="w-3 h-3" />
                                  MOST POPULAR
                                </div>
                              </div>
                            )}

                            <div className="p-5">
                              {/* Tier Name */}
                              <h4 className="text-xl font-bold text-white mb-1.5">{tier.name}</h4>
                              <p className="text-slate-400 text-xs mb-4 h-8 leading-relaxed">{tier.description}</p>

                              {/* Price */}
                              <div className="mb-4">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-3xl font-bold text-white">{tier.price}</span>
                                  <span className="text-slate-500 text-sm">/ {tier.period}</span>
                                </div>
                              </div>

                              {/* Choose Plan Button */}
                              <button
                                onClick={() => handleUpgradeSystem(systemCode)}
                                disabled={isUpgrading}
                                className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                                  tier.isPopular
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : 'bg-slate-800 text-white hover:bg-slate-700'
                                }`}
                              >
                                {isUpgrading ? (
                                  <span className="flex items-center justify-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Subscribing...
                                  </span>
                                ) : (
                                  tier.buttonText
                                )}
                              </button>

                              {/* Features List */}
                              <div className="mt-5 space-y-3">
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                                  What's included:
                                </p>
                                <ul className="space-y-2">
                                  {tier.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <div className="flex-shrink-0 w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center mt-0.5">
                                        <Check className="w-2.5 h-2.5 text-blue-500" />
                                      </div>
                                      <span className="text-slate-400 text-xs leading-relaxed">{feature}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Separator between systems */}
                  {systemCode !== unsubscribedSystems[unsubscribedSystems.length - 1] && (
                    <div className="border-t border-white/[0.06] my-16"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Info */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 text-center">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-white/60">
            <div>
              <span className="font-semibold text-white/80">Organization ID:</span> {systemData?.orgId}
            </div>
            <div className="hidden md:block w-px h-6 bg-white/20"></div>
            <div>
              <span className="font-semibold text-white/80">Active Systems:</span> {systemData?.systemCount}
            </div>
            <div className="hidden md:block w-px h-6 bg-white/20"></div>
            <div>
              <span className="font-semibold text-white/80">Account Created:</span> {systemData?.createdAt ? new Date(systemData.createdAt).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
