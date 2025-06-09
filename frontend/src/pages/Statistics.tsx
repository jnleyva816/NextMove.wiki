import { useState, useEffect } from 'react';
import MenuBar from '../components/MenuBar';
import { statisticsService, ApplicationStats } from '../services/statisticsService';
import { BarChart, DonutChart } from '../components/charts';
import ApplicationFlowCards from '../components/ApplicationFlowCards';

function Statistics() {
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await statisticsService.getStatistics();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch statistics');
        console.error('Error fetching statistics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  const getStatusColors = () => ({
    Applied: '#fcd34d',
    Interviewing: '#fb923c',
    Offered: '#43e97b',
    Rejected: '#ef4444'
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        <MenuBar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto" role="status" aria-label="Loading"></div>
              <p className="text-light-text dark:text-dark-text mt-4">Loading statistics...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        <MenuBar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <p className="text-red-500 text-lg">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        <MenuBar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">
              <p className="text-light-text dark:text-dark-text">No statistics available</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Defensive programming: fallback to byStatus if currentStatusDistribution is missing
  const currentStatusDistribution = stats.currentStatusDistribution || stats.byStatus;
  if (!stats.currentStatusDistribution) {
    console.warn('currentStatusDistribution missing from API response, falling back to byStatus');
  }

  // Prepare data for charts
  const statusColors = getStatusColors();
  const statusProgressionData = Object.entries(stats.byStatus).map(([status, count]) => ({
    label: status,
    value: count,
    color: statusColors[status as keyof typeof statusColors] || '#667eea'
  }));

  const currentStatusData = Object.entries(currentStatusDistribution).map(([status, count]) => ({
    label: status,
    value: count,
    color: statusColors[status as keyof typeof statusColors] || '#667eea'
  }));

  const monthlyData = Object.entries(stats.byMonth).map(([month, count]) => ({
    label: month.substring(0, 7), // Show YYYY-MM format
    value: count
  }));

  // Calculate key metrics for hero cards
  const activeApplications = (currentStatusDistribution.Applied || 0) + (currentStatusDistribution.Interviewing || 0);
  const totalInterviews = stats.interviewStats?.totalInterviews || 0;
  const interviewRate = stats.interviewStats?.conversionRate || 0;

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background">
      <MenuBar />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Hero Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-light-text dark:text-dark-text mb-3">Application Analytics</h1>
            <p className="text-lg text-light-text-secondary dark:text-dark-text-secondary">Track your job search journey and optimize your strategy</p>
          </div>

          {/* Key Metrics Hero Cards - Only 3 most important */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Total Applications - Primary Metric */}
            <div className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 dark:from-primary/10 dark:via-secondary/10 dark:to-accent/10 rounded-3xl p-8 shadow-xl border border-primary/20 dark:border-primary/30 overflow-hidden group">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-5">
                <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
                  <defs>
                    <pattern id="hero-pattern-1" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                      <rect x="0" y="0" width="4" height="4" className="text-primary"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#hero-pattern-1)"/>
                </svg>
              </div>
              
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-primary/10 rounded-2xl">
                    <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold text-primary group-hover:scale-110 transition-transform duration-300">{stats.total}</div>
                    <div className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Total Applications</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-light-text-secondary dark:text-dark-text-secondary">Active</span>
                    <span className="font-semibold text-light-text dark:text-dark-text">{activeApplications}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-light-text-secondary dark:text-dark-text-secondary">Success Rate</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">{stats.successRate}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interview Performance - Secondary Metric */}
            <div className="relative bg-gradient-to-br from-secondary/5 via-accent/5 to-primary/5 dark:from-secondary/10 dark:via-accent/10 dark:to-primary/10 rounded-3xl p-8 shadow-xl border border-secondary/20 dark:border-secondary/30 overflow-hidden group">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-5">
                <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
                  <defs>
                    <pattern id="hero-pattern-2" x="0" y="0" width="15" height="15" patternUnits="userSpaceOnUse">
                      <circle cx="7.5" cy="7.5" r="2" className="text-secondary"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#hero-pattern-2)"/>
                </svg>
              </div>
              
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-secondary/10 rounded-2xl">
                    <svg className="h-8 w-8 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                    </svg>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold text-secondary group-hover:scale-110 transition-transform duration-300">{totalInterviews}</div>
                    <div className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Total Interviews</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-light-text-secondary dark:text-dark-text-secondary">Interview Rate</span>
                    <span className="font-semibold text-light-text dark:text-dark-text">{interviewRate}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-light-text-secondary dark:text-dark-text-secondary">Upcoming</span>
                    <span className="font-semibold text-secondary">{stats.interviewStats?.upcoming || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Response Time - Tertiary Metric */}
            <div className="relative bg-gradient-to-br from-accent/5 via-primary/5 to-secondary/5 dark:from-accent/10 dark:via-primary/10 dark:to-secondary/10 rounded-3xl p-8 shadow-xl border border-accent/20 dark:border-accent/30 overflow-hidden group">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-5">
                <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
                  <defs>
                    <pattern id="hero-pattern-3" x="0" y="0" width="25" height="25" patternUnits="userSpaceOnUse">
                      <polygon points="12.5,3 23,20 2,20" className="text-accent"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#hero-pattern-3)"/>
                </svg>
              </div>
              
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-accent/10 rounded-2xl">
                    <svg className="h-8 w-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold text-accent group-hover:scale-110 transition-transform duration-300">{stats.averageResponseTime}</div>
                    <div className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Avg Response Days</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-light-text-secondary dark:text-dark-text-secondary">Currently Interviewing</span>
                    <span className="font-semibold text-light-text dark:text-dark-text">{currentStatusDistribution.Interviewing || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-light-text-secondary dark:text-dark-text-secondary">Offers Received</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">{currentStatusDistribution.Offered || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Application Flow Cards - Visible on all screen sizes */}
          <div className="mb-12">
            <ApplicationFlowCards stats={stats} />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Status Distribution Donut Chart */}
            <div className="bg-light-surface dark:bg-dark-surface p-8 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-2">Current Status Distribution</h2>
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mb-6">
                Where your applications stand right now
              </p>
              <div className="flex justify-center">
                <DonutChart 
                  data={currentStatusData}
                  width={350}
                  height={350}
                  colorScheme={Object.values(statusColors)}
                  showLabels={currentStatusData.length <= 4}
                  showPercentages={true}
                  useLegend={currentStatusData.length > 4}
                  legendPosition="right"
                  minSliceAngle={0.08}
                />
              </div>
            </div>

            {/* Status Progression Bar Chart */}
            <div className="bg-light-surface dark:bg-dark-surface p-8 rounded-2xl shadow-lg">
              <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-2">Status Progression</h2>
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mb-6">
                How many applications reached each stage
              </p>
              <BarChart 
                data={statusProgressionData}
                width={350}
                height={300}
                colorScheme={Object.values(statusColors)}
                showValues={true}
              />
            </div>
          </div>

          {/* Monthly Applications Trend */}
          <div className="bg-light-surface dark:bg-dark-surface p-8 rounded-2xl shadow-lg">
            <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-2">Monthly Application Trend</h2>
            <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mb-6">
              Your application activity over time
            </p>
            <div className="overflow-x-auto">
              <BarChart 
                data={monthlyData}
                width={Math.max(600, monthlyData.length * 80)}
                height={350}
                colorScheme={['#10b981', '#059669', '#047857', '#065f46', '#064e3b']}
                showValues={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Statistics; 