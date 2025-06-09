import { useNavigate } from 'react-router-dom';
import { JobApplication } from '../services/applicationService';

interface DashboardApplicationsViewProps {
  applications: JobApplication[];
}

function DashboardApplicationsView({ applications }: DashboardApplicationsViewProps) {
  const navigate = useNavigate();

  const getStatusColor = (status: JobApplication['status']) => {
    switch (status) {
      case 'Applied':
        return 'bg-primary/10 text-primary dark:bg-primary/20';
      case 'Interviewing':
        return 'bg-accent/10 text-accent dark:bg-accent/20';
      case 'Offered':
        return 'bg-success/10 text-success dark:bg-success/20';
      case 'Rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    }
  };

  const handleApplicationClick = (applicationId: string) => {
    navigate(`/applications/${applicationId}`);
  };

  const handleJobLinkClick = (e: React.MouseEvent, url: string) => {
    e.stopPropagation();
    window.open(url, '_blank');
  };

  const recentApplications = applications
    .sort((a, b) => new Date(b.applicationDate + 'T00:00:00').getTime() - new Date(a.applicationDate + 'T00:00:00').getTime())
    .slice(0, 6); // Show 6 instead of 5 for better grid layout

  return (
    <div className="bg-light-surface dark:bg-dark-surface shadow-sm rounded-lg overflow-hidden" data-testid="dashboard-applications-view">
      <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
        <h2 className="text-lg font-medium text-light-text dark:text-dark-text">Recent Applications</h2>
        <button
          onClick={() => navigate('/applications')}
          className="text-primary hover:text-primary/80 text-sm font-medium flex items-center group"
        >
          <span>View All</span>
          <svg className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      <div className="border-t border-light-border dark:border-dark-border p-4">
        {applications.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-24 h-24 bg-light-background dark:bg-dark-background rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-light-text-secondary dark:text-dark-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4 text-lg">
              No applications yet. Get started by adding your first application!
            </p>
            <button 
              onClick={() => navigate('/add-application')}
              className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg transition-colors font-medium"
            >
              Add Your First Application
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentApplications.map((application) => (
              <div
                key={application.id}
                className="group bg-light-background dark:bg-dark-background shadow-md rounded-xl p-5 hover:shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] border border-light-border/50 dark:border-dark-border/50 hover:border-primary/30 dark:hover:border-primary/30"
                onClick={() => handleApplicationClick(application.id)}
              >
                {/* Header with company logo and status */}
                <div className="flex justify-between items-start mb-4 gap-2">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
                      <span className="text-sm font-bold text-primary">
                        {application.company.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-light-text dark:text-dark-text group-hover:text-primary transition-colors truncate">
                        {application.jobTitle}
                      </h3>
                      <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary truncate">
                        {application.company}
                      </p>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${getStatusColor(application.status)}`}>
                      {application.status}
                    </span>
                  </div>
                </div>
                
                {/* Content */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-xs text-light-text-secondary dark:text-dark-text-secondary">
                    <svg className="w-3 h-3 mr-1.5 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span className="truncate">{application.location}</span>
                  </div>
                  
                  <div className="flex items-center text-xs text-light-text-secondary dark:text-dark-text-secondary">
                    <svg className="w-3 h-3 mr-1.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium text-green-600 dark:text-green-400">
                      ${application.compensation.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-xs text-light-text-secondary dark:text-dark-text-secondary">
                    <svg className="w-3 h-3 mr-1.5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    <span>Applied {new Date(application.applicationDate + 'T00:00:00').toLocaleDateString()}</span>
                  </div>
                </div>
                
                {/* Description preview */}
                <div className="mb-3">
                  <p className="text-xs text-light-text dark:text-dark-text line-clamp-2 leading-relaxed">
                    {application.description}
                  </p>
                </div>
                
                {/* Footer with action button */}
                <div className="pt-3 border-t border-light-border/30 dark:border-dark-border/30">
                  <div className="flex items-center justify-between">
                    <button
                      className="text-primary hover:text-primary/80 text-xs font-medium flex items-center group-hover:scale-105 transition-transform"
                      onClick={(e) => handleJobLinkClick(e, application.url)}
                    >
                      <span>View Job</span>
                      <svg className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    <div className="text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-70">
                      Click for details
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardApplicationsView; 