import React, { useState } from 'react';

interface JobApplication {
  id: string;
  company: string;
  jobTitle: string;
  status: 'Applied' | 'Interviewing' | 'Offered' | 'Rejected';
  applicationDate: string;
  location: string;
  url: string;
  description: string;
  compensation: number;
}

interface Interview {
  id?: number;
  type: string;
  interviewDate: string;
  notes?: string;
  status?: string;
  interviewerName?: string;
  interviewerEmail?: string;
  location?: string;
  durationMinutes?: number;
  cancellationReason?: string;
  meetingLink?: string;
  interviewFeedback?: string;
  originalDate?: string;
  applicationId?: string;
}

interface DashboardCardData {
  id: string;
  title: string;
  value: number;
  percentage: number;
  icon: React.ReactNode;
  description: string;
  details: {
    label: string;
    value: string | number;
  }[];
}

interface DashboardCardsProps {
  applications: JobApplication[];
  interviews: Interview[];
}

const DashboardCards: React.FC<DashboardCardsProps> = ({ applications, interviews }) => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  
  const total = applications.length;
  const appliedCount = applications.filter(app => app.status === 'Applied').length;
  const interviewingCount = applications.filter(app => app.status === 'Interviewing').length;
  const offeredCount = applications.filter(app => app.status === 'Offered').length;
  const rejectedCount = applications.filter(app => app.status === 'Rejected').length;
  
  // Calculate success rate (avoid division by zero)
  const successRate = total > 0 ? Math.round((offeredCount / total) * 100) : 0;
  
  // Calculate interview rate (avoid division by zero)
  const interviewRate = total > 0 ? Math.round((interviewingCount / total) * 100) : 0;
  
  // Calculate active applications
  const activeApps = appliedCount + interviewingCount;

  // Create dashboard cards with modern minimalist design
  const dashboardCards: DashboardCardData[] = [
    {
      id: 'total',
      title: 'Total Applications',
      value: total,
      percentage: 100,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      description: 'All job applications submitted',
      details: [
        { label: 'Total Submitted', value: total },
        { label: 'Success Rate', value: `${successRate}%` },
        { label: 'Active Applications', value: activeApps }
      ]
    },
    {
      id: 'pending',
      title: 'Applied',
      value: appliedCount,
      percentage: total > 0 ? Math.round((appliedCount / total) * 100) : 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Waiting for initial response',
      details: [
        { label: 'Applications', value: appliedCount },
        { label: 'Percentage', value: `${total > 0 ? Math.round((appliedCount / total) * 100) : 0}%` },
        { label: 'Status', value: 'Applied' }
      ]
    },
    {
      id: 'interviewing',
      title: 'Interviewing',
      value: interviewingCount,
      percentage: total > 0 ? Math.round((interviewingCount / total) * 100) : 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      description: 'Active interview processes',
      details: [
        { label: 'In Process', value: interviewingCount },
        { label: 'Total Interviews', value: interviews.length },
        { label: 'Conversion Rate', value: `${interviewRate}%` }
      ]
    },
    {
      id: 'offers',
      title: 'Offered',
      value: offeredCount,
      percentage: total > 0 ? Math.round((offeredCount / total) * 100) : 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Job offers received',
      details: [
        { label: 'Total Offers', value: offeredCount },
        { label: 'Success Rate', value: `${successRate}%` },
        { label: 'Percentage', value: `${total > 0 ? Math.round((offeredCount / total) * 100) : 0}%` }
      ]
    },
    {
      id: 'rejected',
      title: 'Not Selected',
      value: rejectedCount,
      percentage: total > 0 ? Math.round((rejectedCount / total) * 100) : 0,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      description: 'Applications not moving forward',
      details: [
        { label: 'Total Rejected', value: rejectedCount },
        { label: 'Percentage', value: `${total > 0 ? Math.round((rejectedCount / total) * 100) : 0}%` },
        { label: 'Learning Opportunity', value: 'Keep improving!' }
      ]
    }
  ];

  // Filter out cards with zero values except total
  const visibleCards = dashboardCards.filter(card => card.value > 0);

  return (
    <div className="w-full mb-8">
      {/* Modern CSS for blue-grey glass morphism effect */}
      <style>{`
        .glass-card {
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          background: rgba(148, 163, 184, 0.12);
          border: 1px solid rgba(148, 163, 184, 0.25);
          box-shadow: 0 12px 40px rgba(100, 116, 139, 0.18);
        }
        
        .glass-card:hover {
          background: rgba(148, 163, 184, 0.18);
          border: 1px solid rgba(148, 163, 184, 0.35);
          box-shadow: 0 16px 48px rgba(100, 116, 139, 0.25);
        }
        
        .dark .glass-card {
          background: rgba(71, 85, 105, 0.15);
          border: 1px solid rgba(148, 163, 184, 0.3);
          box-shadow: 0 12px 40px rgba(51, 65, 85, 0.25);
        }
        
        .dark .glass-card:hover {
          background: rgba(71, 85, 105, 0.22);
          border: 1px solid rgba(148, 163, 184, 0.4);
          box-shadow: 0 16px 48px rgba(51, 65, 85, 0.35);
        }
        
        @keyframes pulse-glow {
          0%, 100% { 
            box-shadow: 0 12px 40px rgba(100, 116, 139, 0.18), 0 0 0 0 rgba(99, 102, 241, 0.1);
          }
          50% { 
            box-shadow: 0 16px 48px rgba(100, 116, 139, 0.25), 0 0 20px 4px rgba(99, 102, 241, 0.2);
          }
        }
        
        .glow-animation {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        
        .blue-grey-indicator {
          background: rgba(100, 116, 139, 0.4);
        }
        
        .dark .blue-grey-indicator {
          background: rgba(148, 163, 184, 0.4);
        }
      `}</style>

      <div className="mb-6 text-center">
        <h2 className="text-2xl font-semibold text-light-text dark:text-dark-text mb-2">
          Application Overview
        </h2>
        <p className="text-light-text-secondary dark:text-dark-text-secondary">
          Track your application progress at a glance
        </p>
      </div>

      {/* Show empty state if no cards are visible */}
      {visibleCards.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 text-light-text-secondary dark:text-dark-text-secondary">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-light-text dark:text-dark-text mb-2">
            No Applications Yet
          </h3>
          <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4">
            Start tracking your job applications to see your progress here
          </p>
          <button
            onClick={() => window.location.href = '/add-application'}
            className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-medium transition-all hover:scale-105 shadow-lg"
          >
            Add Your First Application
          </button>
        </div>
      ) : (
        /* Modern Glass Morphism Cards */
        <div className={`
          ${visibleCards.length <= 3 
            ? 'flex flex-wrap justify-center gap-6' 
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 justify-items-center'
          }
        `}>
          {visibleCards.map((card) => (
            <div
              key={card.id}
              className="relative group"
              onMouseEnter={() => setHoveredCard(card.id)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              {/* Main Glass Card */}
              <div
                className={`
                  relative p-6 rounded-2xl cursor-pointer transition-all duration-300 ease-out
                  transform group-hover:scale-105 glass-card
                  ${hoveredCard === card.id ? 'z-50 glow-animation' : 'z-10'}
                  ${visibleCards.length <= 3 ? 'w-64' : ''}
                `}
                style={{ 
                  minHeight: '140px'
                }}
              >
                {/* Card Content */}
                <div className="text-center text-light-text dark:text-dark-text">
                  <div className="mb-3 transition-transform duration-300 group-hover:scale-110 text-light-text dark:text-dark-text opacity-70">
                    {card.icon}
                  </div>
                  <h3 className="font-semibold text-sm mb-2 opacity-90">{card.title}</h3>
                  <div className="text-2xl font-bold mb-2 transition-all duration-300 group-hover:text-3xl">
                    {card.value}
                  </div>
                  <div className="text-xs opacity-60">{card.percentage}% of total</div>
                </div>

                {/* Subtle blue-grey hover glow effect */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-slate-400/10 to-transparent pointer-events-none"></div>
                
                {/* Blue-grey minimalist corner indicators */}
                {hoveredCard === card.id && (
                  <>
                    <div className="absolute top-3 right-3 w-1 h-1 blue-grey-indicator rounded-full animate-pulse"></div>
                    <div className="absolute bottom-3 left-3 w-1 h-1 blue-grey-indicator rounded-full animate-pulse opacity-70" style={{ animationDelay: '0.5s' }}></div>
                  </>
                )}
              </div>

              {/* Hover Popout with Glass Effect */}
              {hoveredCard === card.id && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-4 z-50 animate-in fade-in-0 zoom-in-95 duration-200">
                  <div className="glass-card rounded-xl p-5 min-w-[280px] max-w-sm">
                    {/* Arrow pointing up */}
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 glass-card rotate-45 border-t border-l"></div>
                    
                    <div className="relative">
                      <h4 className="font-semibold text-light-text dark:text-dark-text mb-2 flex items-center">
                        <span className="mr-3 text-light-text dark:text-dark-text opacity-70">{card.icon}</span>
                        <span className="text-lg">{card.title}</span>
                      </h4>
                      <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mb-4">
                        {card.description}
                      </p>
                      
                      {/* Details */}
                      <div className="space-y-3">
                        {card.details.map((detail, idx) => (
                          <div key={idx} className="flex justify-between items-center">
                            <span className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                              {detail.label}:
                            </span>
                            <span className="font-semibold text-light-text dark:text-dark-text">
                              {detail.value}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Progress Bar with subtle styling */}
                      <div className="mt-5">
                        <div className="flex justify-between text-xs text-light-text-secondary dark:text-dark-text-secondary mb-2">
                          <span>Progress</span>
                          <span>{card.percentage}%</span>
                        </div>
                        <div className="w-full bg-light-text/10 dark:bg-dark-text/10 rounded-full h-2.5 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden bg-light-text/40 dark:bg-dark-text/40"
                            style={{
                              width: `${card.percentage}%`
                            }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardCards; 