import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MenuBar from '../components/MenuBar';
import { applicationService, type JobApplication } from '../services/applicationService';
import { interviewService, type Interview, type InterviewType, type InterviewStatus } from '../services/interviewService';
import ReactMarkdown from 'react-markdown';

function ApplicationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [interviewTypes, setInterviewTypes] = useState<InterviewType[]>([]);
  const [interviewStatuses, setInterviewStatuses] = useState<InterviewStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddInterview, setShowAddInterview] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [editingInterview, setEditingInterview] = useState<Interview | null>(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState<Interview | null>(null);
  const [showCancelModal, setShowCancelModal] = useState<Interview | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [editForm, setEditForm] = useState<JobApplication | null>(null);
  const [newInterview, setNewInterview] = useState<Omit<Interview, 'id' | 'application'>>({
    type: '',
    interviewDate: '',
    notes: '',
    status: 'SCHEDULED',
    interviewerName: '',
    interviewerEmail: '',
    location: '',
    durationMinutes: undefined,
    meetingLink: ''
  });

  const [rescheduleData, setRescheduleData] = useState({
    newDate: '',
    reason: ''
  });

  const [cancelReason, setCancelReason] = useState('');

  const fetchApplicationAndInterviews = useCallback(async () => {
    if (!id) {
      setError('No application ID provided');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log('Fetching application and interviews for ID:', id);

      // Fetch application details using the service
      const appData = await applicationService.getApplicationById(id);
      console.log('Application data fetched successfully:', appData);
      setApplication(appData);
      setEditForm(appData);

      // Fetch interviews
      console.log('Fetching interviews for application ID:', id);
      try {
        const interviewsData = await interviewService.getInterviewsByApplicationId(id);
        console.log('Interviews data fetched successfully:', interviewsData);
        setInterviews(interviewsData);
      } catch (interviewError) {
        console.error('Failed to fetch interviews:', interviewError);
        setInterviews([]);
        setError(`Failed to load interviews: ${interviewError instanceof Error ? interviewError.message : 'Unknown error'}`);
      }

      // Fetch interview types and statuses
      try {
        const [typesData, statusesData] = await Promise.all([
          interviewService.getInterviewTypes(),
          interviewService.getInterviewStatuses()
        ]);
        setInterviewTypes(typesData);
        setInterviewStatuses(statusesData);
      } catch (err) {
        console.error('Failed to fetch interview options:', err);
        // Set default values if API fails
        setInterviewTypes([
          { value: 'TECHNICAL_INTERVIEW', label: 'Technical Interview' },
          { value: 'HR_INTERVIEW', label: 'HR Interview' },
          { value: 'BEHAVIORAL_INTERVIEW', label: 'Behavioral Interview' },
          { value: 'PHONE_SCREENING', label: 'Phone Screening' },
          { value: 'FINAL_INTERVIEW', label: 'Final Interview' },
          { value: 'OTHER', label: 'Other' }
        ]);
        setInterviewStatuses([
          { value: 'SCHEDULED', label: 'Scheduled' },
          { value: 'COMPLETED', label: 'Completed' },
          { value: 'CANCELLED', label: 'Cancelled' },
          { value: 'RESCHEDULED', label: 'Rescheduled' }
        ]);
      }
    } catch (err) {
      console.error('Error in fetchApplicationAndInterviews:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplicationAndInterviews();
  }, [fetchApplicationAndInterviews]);

  const handleSaveApplication = async () => {
    if (!editForm || !id) return;

    try {
      const updatedApp = await applicationService.updateApplication(id, editForm);
      setApplication(updatedApp);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while saving');
    }
  };

  const handleDeleteApplication = async () => {
    if (!id) return;

    try {
      await applicationService.deleteApplication(id);
      navigate('/applications');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while deleting the application');
      setShowDeleteConfirmation(false);
    }
  };

  const handleAddInterview = async () => {
    if (!id) return;

    if (!newInterview.type.trim()) {
      setError('Interview type is required');
      return;
    }
    if (!newInterview.interviewDate) {
      setError('Interview date and time is required');
      return;
    }

    try {
      const interviewData = {
        type: newInterview.type.trim(),
        interviewDate: newInterview.interviewDate,
        notes: newInterview.notes?.trim() || '',
        status: newInterview.status || 'SCHEDULED',
        interviewerName: newInterview.interviewerName?.trim() || '',
        interviewerEmail: newInterview.interviewerEmail?.trim() || '',
        location: newInterview.location?.trim() || '',
        durationMinutes: newInterview.durationMinutes || undefined,
        meetingLink: newInterview.meetingLink?.trim() || ''
      };

      console.log('Submitting interview data:', interviewData);
      
      const createdInterview = await interviewService.createInterview(id, interviewData);
      setInterviews(prev => [...prev, createdInterview]);
      setShowAddInterview(false);
      setNewInterview({
        type: '',
        interviewDate: '',
        notes: '',
        status: 'SCHEDULED',
        interviewerName: '',
        interviewerEmail: '',
        location: '',
        durationMinutes: undefined,
        meetingLink: ''
      });
      setError(null);
    } catch (err) {
      console.error('Error adding interview:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while adding interview');
    }
  };

  const handleEditInterview = async () => {
    if (!id || !editingInterview?.id) return;

    try {
      const updatedInterview = await interviewService.updateInterview(
        id, 
        editingInterview.id.toString(), 
        editingInterview
      );
      setInterviews(prev => 
        prev.map(interview => 
          interview.id === updatedInterview.id ? updatedInterview : interview
        )
      );
      setEditingInterview(null);
      setError(null);
    } catch (err) {
      console.error('Error updating interview:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while updating interview');
    }
  };

  const handleDeleteInterview = async (interviewId: number) => {
    if (!id) return;

    try {
      await interviewService.deleteInterview(id, interviewId.toString());
      setInterviews(prev => prev.filter(interview => interview.id !== interviewId));
      setError(null);
    } catch (err) {
      console.error('Error deleting interview:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while deleting interview');
    }
  };

  const handleCancelInterview = async () => {
    if (!id || !showCancelModal?.id) return;

    try {
      const cancelledInterview = await interviewService.cancelInterview(
        id,
        showCancelModal.id.toString(),
        cancelReason
      );
      setInterviews(prev =>
        prev.map(interview =>
          interview.id === cancelledInterview.id ? cancelledInterview : interview
        )
      );
      setShowCancelModal(null);
      setCancelReason('');
      setError(null);
    } catch (err) {
      console.error('Error cancelling interview:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while cancelling interview');
    }
  };

  const handleRescheduleInterview = async () => {
    if (!id || !showRescheduleModal?.id) return;

    if (!rescheduleData.newDate) {
      setError('New date is required for rescheduling');
      return;
    }

    try {
      const rescheduledInterview = await interviewService.rescheduleInterview(
        id,
        showRescheduleModal.id.toString(),
        rescheduleData
      );
      setInterviews(prev =>
        prev.map(interview =>
          interview.id === rescheduledInterview.id ? rescheduledInterview : interview
        )
      );
      setShowRescheduleModal(null);
      setRescheduleData({ newDate: '', reason: '' });
      setError(null);
    } catch (err) {
      console.error('Error rescheduling interview:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while rescheduling interview');
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'COMPLETED': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'CANCELLED': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'RESCHEDULED': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'NO_SHOW': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        <MenuBar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="mt-2 text-light-text dark:text-dark-text">Loading application details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        <MenuBar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-light-text dark:text-dark-text mb-4">Application Not Found</h1>
            <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4">
              The application you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <button
              onClick={() => navigate('/applications')}
              className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Back to Applications
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background">
      <MenuBar />
      <div className="container mx-auto px-4 py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg">
            <div className="flex justify-between items-center">
              <p className="text-red-800 dark:text-red-400">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
              >
                ×
              </button>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Application Header Card */}
          <div className="bg-light-surface dark:bg-dark-surface rounded-xl shadow-lg p-6 border border-light-border/50 dark:border-dark-border/50">
            <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-6">
              {/* Company Logo and Basic Info */}
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center shadow-md">
                  <span className="text-2xl font-bold text-primary">
                    {application.company.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-light-text dark:text-dark-text mb-2">
                    {application.jobTitle}
                  </h1>
                  <p className="text-xl text-light-text-secondary dark:text-dark-text-secondary">
                    {application.company}
                  </p>
                  <div className="flex items-center mt-2 text-sm text-light-text-secondary dark:text-dark-text-secondary">
                    <svg className="w-4 h-4 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    <span>Applied on {new Date(application.applicationDate + 'T00:00:00').toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              
              {/* Status and Actions */}
              <div className="lg:ml-auto flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
                <span className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold ${
                  application.status === 'Applied' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                  application.status === 'Interviewing' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                  application.status === 'Offered' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                  'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {application.status}
                </span>
                
                <div className="flex space-x-2">
                  {!isEditing ? (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirmation(true)}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleSaveApplication}
                        className="bg-success hover:bg-success/90 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditForm(application);
                        }}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Application Details Card */}
          <div className="bg-light-surface dark:bg-dark-surface rounded-xl shadow-lg p-6 border border-light-border/50 dark:border-dark-border/50">
            <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
              </svg>
              Application Details
            </h2>

            {/* Application Form/Display */}
            {isEditing && editForm ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Company</label>
                  <input
                    type="text"
                    value={editForm.company}
                    onChange={(e) => setEditForm({...editForm, company: e.target.value})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Job Title</label>
                  <input
                    type="text"
                    value={editForm.jobTitle}
                    onChange={(e) => setEditForm({...editForm, jobTitle: e.target.value})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Location</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({...editForm, status: e.target.value as JobApplication['status']})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  >
                    <option value="Applied">Applied</option>
                    <option value="Interviewing">Interviewing</option>
                    <option value="Offered">Offered</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Compensation</label>
                  <input
                    type="number"
                    value={editForm.compensation}
                    onChange={(e) => setEditForm({...editForm, compensation: parseInt(e.target.value)})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Job URL</label>
                  <input
                    type="url"
                    value={editForm.url || ''}
                    onChange={(e) => setEditForm({...editForm, url: e.target.value})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                    rows={4}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <div className="bg-light-background/50 dark:bg-dark-background/50 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-1a1 1 0 00-1-1H9a1 1 0 00-1 1v1a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Company</p>
                  </div>
                  <p className="text-lg font-semibold text-light-text dark:text-dark-text">{application.company}</p>
                </div>
                
                <div className="bg-light-background/50 dark:bg-dark-background/50 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zM4 10a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm7-1a1 1 0 100 2h1a1 1 0 100-2h-1z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Position</p>
                  </div>
                  <p className="text-lg font-semibold text-light-text dark:text-dark-text">{application.jobTitle}</p>
                </div>
                
                <div className="bg-light-background/50 dark:bg-dark-background/50 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Location</p>
                  </div>
                  <p className="text-lg font-semibold text-light-text dark:text-dark-text">{application.location}</p>
                </div>
                
                <div className="bg-light-background/50 dark:bg-dark-background/50 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Compensation</p>
                  </div>
                  <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                    {application.compensation ? `$${application.compensation.toLocaleString()}` : 'Not specified'}
                  </p>
                </div>
                
                <div className="bg-light-background/50 dark:bg-dark-background/50 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <svg className="w-5 h-5 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Job Posting</p>
                  </div>
                  {application.url ? (
                    <a 
                      href={application.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary/80 font-medium flex items-center"
                    >
                      <span>View Original Posting</span>
                      <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </a>
                  ) : (
                    <p className="text-light-text-secondary dark:text-dark-text-secondary">Not provided</p>
                  )}
                </div>
                
                <div className="md:col-span-2 xl:col-span-3 bg-light-background/50 dark:bg-dark-background/50 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <svg className="w-5 h-5 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm2 2a1 1 0 000 2h.01a1 1 0 100-2H5zm3 0a1 1 0 000 2h3a1 1 0 100-2H8z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Description</p>
                  </div>
                  <ReactMarkdown>{application.description}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>

          {/* Interviews Section */}
          <div className="bg-light-surface dark:bg-dark-surface rounded-xl shadow-lg p-6 border border-light-border/50 dark:border-dark-border/50">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-light-text dark:text-dark-text flex items-center">
                <svg className="w-5 h-5 mr-2 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
                Interviews ({interviews.length})
              </h2>
              <button
                onClick={() => setShowAddInterview(true)}
                className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Add Interview
              </button>
            </div>

            {/* Add Interview Form */}
            {showAddInterview && (
              <div className="mb-6 p-6 border border-light-border dark:border-dark-border rounded-xl bg-light-background/30 dark:bg-dark-background/30">
                <h3 className="text-lg font-semibold text-light-text dark:text-dark-text mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  Schedule New Interview
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Interview Type</label>
                    <select
                      value={newInterview.type}
                      onChange={(e) => setNewInterview({...newInterview, type: e.target.value})}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    >
                      <option value="">Select interview type</option>
                      {interviewTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Date & Time</label>
                    <input
                      type="datetime-local"
                      value={newInterview.interviewDate}
                      onChange={(e) => setNewInterview({...newInterview, interviewDate: e.target.value})}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Interviewer Name</label>
                    <input
                      type="text"
                      value={newInterview.interviewerName}
                      onChange={(e) => setNewInterview({...newInterview, interviewerName: e.target.value})}
                      placeholder="Enter interviewer's name"
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Location</label>
                    <input
                      type="text"
                      value={newInterview.location}
                      onChange={(e) => setNewInterview({...newInterview, location: e.target.value})}
                      placeholder="Office, video call, etc."
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Notes</label>
                    <textarea
                      value={newInterview.notes}
                      onChange={(e) => setNewInterview({...newInterview, notes: e.target.value})}
                      rows={3}
                      placeholder="Any additional notes or preparation details..."
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={handleAddInterview}
                    className="bg-success hover:bg-success/90 text-white px-6 py-3 rounded-lg transition-colors flex items-center font-medium"
                  >
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Schedule Interview
                  </button>
                  <button
                    onClick={() => setShowAddInterview(false)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors flex items-center font-medium"
                  >
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Edit Interview Form */}
            {editingInterview && (
              <div className="mb-6 p-6 border border-light-border dark:border-dark-border rounded-xl bg-light-background/30 dark:bg-dark-background/30">
                <h3 className="text-lg font-semibold text-light-text dark:text-dark-text mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                  Edit Interview
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Type</label>
                    <select
                      value={editingInterview.type}
                      onChange={(e) => setEditingInterview({...editingInterview, type: e.target.value})}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    >
                      {interviewTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Date & Time</label>
                    <input
                      type="datetime-local"
                      value={editingInterview.interviewDate}
                      onChange={(e) => setEditingInterview({...editingInterview, interviewDate: e.target.value})}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Status</label>
                    <select
                      value={editingInterview.status || 'SCHEDULED'}
                      onChange={(e) => setEditingInterview({...editingInterview, status: e.target.value})}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    >
                      {interviewStatuses.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Interviewer Name</label>
                    <input
                      type="text"
                      value={editingInterview.interviewerName || ''}
                      onChange={(e) => setEditingInterview({...editingInterview, interviewerName: e.target.value})}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Location</label>
                    <input
                      type="text"
                      value={editingInterview.location || ''}
                      onChange={(e) => setEditingInterview({...editingInterview, location: e.target.value})}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-sm font-medium text-light-text dark:text-dark-text">Notes</label>
                    <textarea
                      value={editingInterview.notes || ''}
                      onChange={(e) => setEditingInterview({...editingInterview, notes: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-surface dark:bg-dark-surface text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={handleEditInterview}
                    className="bg-success hover:bg-success/90 text-white px-6 py-3 rounded-lg transition-colors flex items-center font-medium"
                  >
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditingInterview(null)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors flex items-center font-medium"
                  >
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Interviews List */}
            {interviews.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-light-background/50 dark:bg-dark-background/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-light-text-secondary dark:text-dark-text-secondary" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-light-text-secondary dark:text-dark-text-secondary">
                  No interviews scheduled yet. Click "Add Interview" to get started.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {interviews.map((interview) => (
                  <div
                    key={interview.id}
                    className="bg-light-background/30 dark:bg-dark-background/30 border border-light-border/50 dark:border-dark-border/50 rounded-xl p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`w-3 h-3 rounded-full ${
                            interview.status === 'SCHEDULED' ? 'bg-blue-500' :
                            interview.status === 'COMPLETED' ? 'bg-green-500' :
                            interview.status === 'CANCELLED' ? 'bg-red-500' :
                            'bg-yellow-500'
                          }`}></div>
                          <h4 className="text-lg font-semibold text-light-text dark:text-dark-text">
                            {interviewTypes.find(t => t.value === interview.type)?.label || interview.type}
                          </h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(interview.status || 'SCHEDULED')}`}>
                            {interviewStatuses.find(s => s.value === interview.status)?.label || interview.status}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div className="flex items-center text-sm text-light-text-secondary dark:text-dark-text-secondary">
                            <svg className="w-4 h-4 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                            <span>{new Date(interview.interviewDate).toLocaleString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}</span>
                            {interview.originalDate && interview.originalDate !== interview.interviewDate && (
                              <span className="ml-2 text-xs text-orange-600 dark:text-orange-400">
                                (Rescheduled)
                              </span>
                            )}
                          </div>
                          
                          {interview.interviewerName && (
                            <div className="flex items-center text-sm text-light-text-secondary dark:text-dark-text-secondary">
                              <svg className="w-4 h-4 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                              </svg>
                              <span>{interview.interviewerName}</span>
                            </div>
                          )}
                          
                          {interview.location && (
                            <div className="flex items-center text-sm text-light-text-secondary dark:text-dark-text-secondary md:col-span-2">
                              <svg className="w-4 h-4 mr-2 text-primary/60" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                              </svg>
                              <span>{interview.location}</span>
                            </div>
                          )}
                        </div>
                        
                        {interview.notes && (
                          <div className="mb-4 p-3 bg-light-surface/50 dark:bg-dark-surface/50 rounded-lg">
                            <p className="text-sm text-light-text dark:text-dark-text">{interview.notes}</p>
                          </div>
                        )}
                        
                        {interview.cancellationReason && (
                          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-sm text-red-600 dark:text-red-400">
                              <span className="font-medium">Cancelled:</span> {interview.cancellationReason}
                            </p>
                          </div>
                        )}
                        
                        {interview.interviewFeedback && (
                          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                            <p className="text-sm text-green-600 dark:text-green-400">
                              <span className="font-medium">Feedback:</span> {interview.interviewFeedback}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col space-y-2 ml-4">
                        <button
                          onClick={() => setEditingInterview(interview)}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Edit Interview"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                        </button>
                        {interview.status === 'SCHEDULED' && (
                          <>
                            <button
                              onClick={() => setShowRescheduleModal(interview)}
                              className="text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300 p-2 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-lg transition-colors"
                              title="Reschedule Interview"
                            >
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setShowCancelModal(interview)}
                              className="text-orange-600 hover:text-orange-800 dark:text-orange-400 dark:hover:text-orange-300 p-2 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors"
                              title="Cancel Interview"
                            >
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                              </svg>
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => interview.id && handleDeleteInterview(interview.id)}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete Interview"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirmation && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-light-surface dark:bg-dark-surface rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 border border-light-border/50 dark:border-dark-border/50">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-light-text dark:text-dark-text">Delete Application</h3>
              </div>
              <p className="text-light-text-secondary dark:text-dark-text-secondary mb-8 leading-relaxed">
                Are you sure you want to delete this application? This action cannot be undone and will remove all associated interviews and data.
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={handleDeleteApplication}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center justify-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Delete Application
                </button>
                <button
                  onClick={() => setShowDeleteConfirmation(false)}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center justify-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reschedule Modal */}
        {showRescheduleModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-light-surface dark:bg-dark-surface rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 border border-light-border/50 dark:border-dark-border/50">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-light-text dark:text-dark-text">Reschedule Interview</h3>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">New Date & Time</label>
                  <input
                    type="datetime-local"
                    value={rescheduleData.newDate}
                    onChange={(e) => setRescheduleData({...rescheduleData, newDate: e.target.value})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Reason for Rescheduling</label>
                  <input
                    type="text"
                    placeholder="Why is this interview being rescheduled?"
                    value={rescheduleData.reason}
                    onChange={(e) => setRescheduleData({...rescheduleData, reason: e.target.value})}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
              </div>
              <div className="flex space-x-4 mt-8">
                <button
                  onClick={handleRescheduleInterview}
                  className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center justify-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  Reschedule Interview
                </button>
                <button
                  onClick={() => {
                    setShowRescheduleModal(null);
                    setRescheduleData({ newDate: '', reason: '' });
                  }}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center justify-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-light-surface dark:bg-dark-surface rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 border border-light-border/50 dark:border-dark-border/50">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-light-text dark:text-dark-text">Cancel Interview</h3>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">Reason for Cancellation</label>
                  <input
                    type="text"
                    placeholder="Why is this interview being cancelled?"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="w-full px-4 py-3 border border-light-border dark:border-dark-border rounded-lg bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                  />
                </div>
              </div>
              <div className="flex space-x-4 mt-8">
                <button
                  onClick={handleCancelInterview}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center justify-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Cancel Interview
                </button>
                <button
                  onClick={() => {
                    setShowCancelModal(null);
                    setCancelReason('');
                  }}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center justify-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Keep Interview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ApplicationDetail; 