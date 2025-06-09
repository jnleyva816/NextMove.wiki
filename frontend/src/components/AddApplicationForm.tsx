import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationService } from '../services/applicationService';
import { jobParsingService } from '../services/jobParsingService';
import MenuBar from './MenuBar';

interface ApplicationFormData {
  company: string;
  jobTitle: string;
  location: string;
  url: string;
  description: string;
  compensation: number;
  experienceLevel: string;
  status: 'Applied' | 'Interviewing' | 'Offered' | 'Rejected';
  applicationDate: string;
}

const STEPS = [
  { id: 1, title: 'Job URL', description: 'Parse job details' },
  { id: 2, title: 'Details', description: 'Company & position' },
  { id: 3, title: 'Salary', description: 'Pay & experience' },
  { id: 4, title: 'Status', description: 'Application state' },
  { id: 5, title: 'Review', description: 'Confirm & submit' },
];

function AddApplicationForm() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ApplicationFormData>({
    company: '',
    jobTitle: '',
    location: '',
    url: '',
    description: '',
    compensation: 0,
    experienceLevel: '',
    status: 'Applied',
    applicationDate: new Date().toISOString().split('T')[0],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parseSuccess, setParseSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await applicationService.createApplication(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create application');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'compensation' ? parseFloat(value) : value,
    }));
  };

  const handleParseUrl = async () => {
    if (!formData.url.trim()) {
      setError('Please enter a URL to parse');
      return;
    }

    setIsParsing(true);
    setError(null);
    setParseSuccess(null);

    try {
      const result = await jobParsingService.parseJobUrl(formData.url);
      
      if (result.successful) {
        setFormData(prev => ({
          ...prev,
          company: result.company || prev.company,
          jobTitle: result.jobTitle || prev.jobTitle,
          location: result.location || prev.location,
          description: result.description || prev.description,
          compensation: result.compensation || prev.compensation,
          experienceLevel: result.experienceLevel || prev.experienceLevel,
        }));
        
        setParseSuccess(`Successfully parsed job information from ${result.source} parser`);
      } else {
        setError(result.errorMessage || 'Failed to parse URL');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse URL');
    } finally {
      setIsParsing(false);
    }
  };

  const nextStep = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
      setError(null);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError(null);
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return true; // URL parsing is optional
      case 2:
        return formData.company.trim() && formData.jobTitle.trim();
      case 3:
        return true; // Compensation fields are optional
      case 4:
        return formData.status && formData.applicationDate;
      case 5:
        return true; // Review step
      default:
        return false;
    }
  };

  const StepperHeader = () => (
    <div className="mb-8">
      <div className="flex items-center justify-center">
        <div className="flex items-center max-w-2xl mx-auto">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center text-center">
                <div
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-200 mb-1 ${
                    currentStep === step.id
                      ? 'bg-primary text-white ring-2 ring-primary/20'
                      : currentStep > step.id
                      ? 'bg-green-500 text-white'
                      : 'bg-light-surface dark:bg-dark-surface text-light-text-secondary dark:text-dark-text-secondary border border-light-border dark:border-dark-border'
                  }`}
                >
                  {currentStep > step.id ? (
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    step.id
                  )}
                </div>
                <div className="hidden sm:block">
                  <div className={`text-xs font-medium ${currentStep === step.id ? 'text-primary' : 'text-light-text dark:text-dark-text'}`}>
                    {step.title}
                  </div>
                </div>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-8 sm:w-12 h-0.5 mx-2 sm:mx-3 transition-all duration-200 ${
                    currentStep > step.id ? 'bg-green-500' : 'bg-light-border dark:bg-dark-border'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Current step indicator */}
      <div className="mt-4 text-center">
        <div className={`text-sm font-medium ${currentStep === STEPS[currentStep - 1]?.id ? 'text-primary' : 'text-light-text dark:text-dark-text'}`}>
          {STEPS[currentStep - 1]?.title}
        </div>
        <div className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
          {STEPS[currentStep - 1]?.description}
        </div>
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Let's Find Your Job</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Start by entering a job URL to automatically parse details, or skip to enter them manually
              </p>
            </div>
            
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                Job URL
              </label>
              <div className="flex rounded-lg shadow-sm">
                <input
                  type="url"
                  id="url"
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  className="flex-1 rounded-l-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  placeholder="https://example.com/jobs/123"
                />
                <button
                  type="button"
                  onClick={handleParseUrl}
                  disabled={isParsing || !formData.url.trim()}
                  className="inline-flex items-center px-6 py-3 border border-l-0 border-light-border dark:border-dark-border rounded-r-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isParsing ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Parsing...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      Parse URL
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-xs text-light-text-secondary dark:text-dark-text-secondary">
                💡 Enter a job URL and click "Parse URL" to automatically fill in the job details
              </p>
            </div>

            {parseSuccess && (
              <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-lg p-4">
                <div className="flex">
                  <svg className="flex-shrink-0 w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3">
                    <p className="text-green-800 dark:text-green-400 text-sm font-medium">Success!</p>
                    <p className="text-green-800 dark:text-green-400 text-sm">{parseSuccess}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Job Details</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Tell us about the company and position you're applying for
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Company *
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  required
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  placeholder="e.g., Google, Meta, Netflix"
                />
              </div>

              <div>
                <label htmlFor="jobTitle" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Job Title *
                </label>
                <input
                  type="text"
                  id="jobTitle"
                  name="jobTitle"
                  required
                  value={formData.jobTitle}
                  onChange={handleChange}
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  placeholder="e.g., Senior Software Engineer"
                />
              </div>
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                Location
              </label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                placeholder="e.g., San Francisco, CA or Remote"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                Job Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                placeholder="Paste the job description here or add key requirements..."
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Compensation & Level</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Let's add salary information and experience level details
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="compensation" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Annual Compensation
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-light-text-secondary dark:text-dark-text-secondary sm:text-sm">$</span>
                  </div>
                  <input
                    type="number"
                    id="compensation"
                    name="compensation"
                    value={formData.compensation}
                    onChange={handleChange}
                    className="w-full pl-7 rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                    placeholder="120000"
                  />
                </div>
                <p className="mt-1 text-xs text-light-text-secondary dark:text-dark-text-secondary">
                  Enter base salary or total compensation
                </p>
              </div>

              <div>
                <label htmlFor="experienceLevel" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Experience Level
                </label>
                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                >
                  <option value="">Not specified</option>
                  <option value="JUNIOR">Junior (0-2 years)</option>
                  <option value="MID">Mid-level (2-5 years)</option>
                  <option value="SENIOR">Senior (5+ years)</option>
                  <option value="LEAD">Lead/Principal (8+ years)</option>
                  <option value="EXECUTIVE">Executive/Director</option>
                </select>
                <p className="mt-1 text-xs text-light-text-secondary dark:text-dark-text-secondary">
                  This helps categorize the role level
                </p>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Application Status</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Set the current status and timeline for this application
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Current Status *
                </label>
                <select
                  id="status"
                  name="status"
                  required
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                >
                  <option value="Applied">🎯 Applied</option>
                  <option value="Interviewing">💬 Interviewing</option>
                  <option value="Offered">🎉 Offered</option>
                  <option value="Rejected">❌ Rejected</option>
                </select>
              </div>

              <div>
                <label htmlFor="applicationDate" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Application Date *
                </label>
                <input
                  type="date"
                  id="applicationDate"
                  name="applicationDate"
                  required
                  value={formData.applicationDate}
                  onChange={handleChange}
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Review Your Application</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Please review all the details before submitting
              </p>
            </div>

            <div className="bg-light-surface dark:bg-dark-surface rounded-lg p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Company</span>
                  <p className="text-light-text dark:text-dark-text font-medium">{formData.company || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Job Title</span>
                  <p className="text-light-text dark:text-dark-text font-medium">{formData.jobTitle || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Location</span>
                  <p className="text-light-text dark:text-dark-text font-medium">{formData.location || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Status</span>
                  <p className="text-light-text dark:text-dark-text font-medium">{formData.status}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Compensation</span>
                  <p className="text-light-text dark:text-dark-text font-medium">
                    {formData.compensation ? `$${formData.compensation.toLocaleString()}` : 'Not specified'}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Application Date</span>
                  <p className="text-light-text dark:text-dark-text font-medium">
                    {new Date(formData.applicationDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {formData.description && (
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Description</span>
                  <p className="text-light-text dark:text-dark-text mt-1 text-sm leading-relaxed">
                    {formData.description.substring(0, 200)}
                    {formData.description.length > 200 && '...'}
                  </p>
                </div>
              )}

              {formData.url && (
                <div>
                  <span className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary">Job URL</span>
                  <p className="text-primary text-sm break-all">{formData.url}</p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background">
      <MenuBar />
      
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-light-text dark:text-dark-text mb-2">Add New Job Application</h1>
          <p className="text-light-text-secondary dark:text-dark-text-secondary">
            Step {currentStep} of {STEPS.length} - {STEPS[currentStep - 1]?.description}
          </p>
        </div>

        <div className="bg-light-surface dark:bg-dark-surface rounded-xl shadow-lg p-8">
          <StepperHeader />

          {error && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-lg p-4">
              <div className="flex">
                <svg className="flex-shrink-0 w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div className="ml-3">
                  <p className="text-red-800 dark:text-red-400 text-sm font-medium">Error</p>
                  <p className="text-red-800 dark:text-red-400 text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={currentStep === 5 ? handleSubmit : (e) => e.preventDefault()}>
            <div className="min-h-[400px]">
              {renderStepContent()}
            </div>

            <div className="flex justify-between items-center pt-8 mt-8 border-t border-light-border dark:border-dark-border">
              <button
                type="button"
                onClick={currentStep === 1 ? () => navigate('/dashboard') : prevStep}
                className="px-6 py-3 text-sm font-medium text-light-text dark:text-dark-text bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border rounded-lg hover:bg-light-surface dark:hover:bg-dark-surface focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                {currentStep === 1 ? 'Cancel' : 'Previous'}
              </button>

              <div className="flex space-x-3">
                {currentStep < 5 && (
                  <button
                    type="button"
                    onClick={nextStep}
                    disabled={!canProceedToNext()}
                    className="px-6 py-3 text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    Next Step
                    <svg className="ml-2 w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}

                {currentStep === 5 && (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving Application...
                      </>
                    ) : (
                      <>
                        <svg className="mr-2 w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Submit Application
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddApplicationForm; 