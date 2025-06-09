import { useState } from 'react';
import { profileService, ProfileUpdateRequest } from '../services/profileService';

interface ProfileSetupProps {
  onComplete: () => void;
  onSkip: () => void;
}

const STEPS = [
  { id: 1, title: 'Basic Info', description: 'Personal details' },
  { id: 2, title: 'Skills', description: 'Skills & preferences' },
  { id: 3, title: 'Professional', description: 'Work preferences' },
  { id: 4, title: 'Salary', description: 'Compensation & links' },
  { id: 5, title: 'Review', description: 'Confirm & complete' },
];

function ProfileSetup({ onComplete, onSkip }: ProfileSetupProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ProfileUpdateRequest>({
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    phoneNumber: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    salaryMin: undefined,
    salaryMax: undefined,
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [jobTypes, setJobTypes] = useState<string[]>([]);
  const [preferredLocations, setPreferredLocations] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Skill management
  const [newSkill, setNewSkill] = useState('');
  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };
  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  // Job type management
  const [newJobType, setNewJobType] = useState('');
  const addJobType = () => {
    if (newJobType.trim() && !jobTypes.includes(newJobType.trim())) {
      setJobTypes([...jobTypes, newJobType.trim()]);
      setNewJobType('');
    }
  };
  const removeJobType = (jobTypeToRemove: string) => {
    setJobTypes(jobTypes.filter(jobType => jobType !== jobTypeToRemove));
  };

  // Preferred location management
  const [newPreferredLocation, setNewPreferredLocation] = useState('');
  const addPreferredLocation = () => {
    if (newPreferredLocation.trim() && !preferredLocations.includes(newPreferredLocation.trim())) {
      setPreferredLocations([...preferredLocations, newPreferredLocation.trim()]);
      setNewPreferredLocation('');
    }
  };
  const removePreferredLocation = (locationToRemove: string) => {
    setPreferredLocations(preferredLocations.filter(location => location !== locationToRemove));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'salaryMin' || name === 'salaryMax' 
        ? (value === '' ? undefined : parseInt(value)) 
        : value,
    }));
  };

  const nextStep = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
      setError('');
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return true; // Basic info is optional
      case 2:
        return true; // Skills are optional
      case 3:
        return true; // Job preferences are optional
      case 4:
        return true; // Salary and links are optional
      case 5:
        return true; // Review step
      default:
        return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const profileData: ProfileUpdateRequest = {
        ...formData,
        skills: skills.length > 0 ? profileService.stringifySkills(skills) : undefined,
        jobTypes: jobTypes.length > 0 ? profileService.stringifyJobTypes(jobTypes) : undefined,
        preferredLocations: preferredLocations.length > 0 ? profileService.stringifyPreferredLocations(preferredLocations) : undefined,
      };

      await profileService.completeProfile(profileData);
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete profile setup');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    onSkip();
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
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Personal Information</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Let's start with some basic information about you
              </p>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName || ''}
                  onChange={handleChange}
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  placeholder="Your first name"
                />
              </div>

              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName || ''}
                  onChange={handleChange}
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  placeholder="Your last name"
                />
              </div>
            </div>

            {/* Bio */}
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                value={formData.bio || ''}
                onChange={handleChange}
                placeholder="Tell us a bit about yourself and your professional background..."
                className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
              />
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Current Location
                </label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location || ''}
                  onChange={handleChange}
                  placeholder="e.g., San Francisco, CA"
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                />
              </div>

              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Phone Number
                </label>
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber || ''}
                  onChange={handleChange}
                  placeholder="e.g., (555) 123-4567"
                  className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Skills & Expertise</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Add your technical skills and areas of expertise
              </p>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                Skills
              </label>
              
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary border border-primary/20"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-2 text-primary/70 hover:text-primary"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="Add a skill (e.g., JavaScript, React, Python)"
                  className="flex-1 rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                >
                  Add
                </button>
              </div>
              <p className="mt-2 text-xs text-light-text-secondary dark:text-dark-text-secondary">
                Add technical skills, programming languages, frameworks, and tools you're proficient with
              </p>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Work Preferences</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Tell us about your job preferences and work style
              </p>
            </div>

            {/* Job Types */}
            <div>
              <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                Preferred Job Types
              </label>
              
              {jobTypes.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {jobTypes.map((jobType, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-secondary/10 text-secondary border border-secondary/20"
                    >
                      {jobType}
                      <button
                        type="button"
                        onClick={() => removeJobType(jobType)}
                        className="ml-2 text-secondary/70 hover:text-secondary"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newJobType}
                  onChange={(e) => setNewJobType(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addJobType())}
                  placeholder="Add job type (e.g., Full-time, Remote, Contract)"
                  className="flex-1 rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={addJobType}
                  className="px-4 py-2 bg-secondary text-white text-sm font-medium rounded-lg hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary transition-colors"
                >
                  Add
                </button>
              </div>
              <p className="mt-2 text-xs text-light-text-secondary dark:text-dark-text-secondary">
                Examples: Full-time, Part-time, Contract, Remote, Hybrid, On-site
              </p>
            </div>

            {/* Preferred Locations */}
            <div>
              <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                Preferred Work Locations
              </label>
              
              {preferredLocations.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {preferredLocations.map((location, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-accent/10 text-accent border border-accent/20"
                    >
                      {location}
                      <button
                        type="button"
                        onClick={() => removePreferredLocation(location)}
                        className="ml-2 text-accent/70 hover:text-accent"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPreferredLocation}
                  onChange={(e) => setNewPreferredLocation(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addPreferredLocation())}
                  placeholder="Add preferred location (e.g., New York, Remote, Hybrid)"
                  className="flex-1 rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={addPreferredLocation}
                  className="px-4 py-2 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent transition-colors"
                >
                  Add
                </button>
              </div>
              <p className="mt-2 text-xs text-light-text-secondary dark:text-dark-text-secondary">
                Add cities, states, or work arrangements you prefer
              </p>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Compensation & Links</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Set your salary expectations and add professional links
              </p>
            </div>

            {/* Salary Range */}
            <div>
              <h4 className="text-lg font-medium text-light-text dark:text-dark-text mb-4">Salary Expectations</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="salaryMin" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                    Minimum Salary ($)
                  </label>
                  <input
                    id="salaryMin"
                    name="salaryMin"
                    type="number"
                    value={formData.salaryMin || ''}
                    onChange={handleChange}
                    placeholder="e.g., 80000"
                    className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="salaryMax" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                    Maximum Salary ($)
                  </label>
                  <input
                    id="salaryMax"
                    name="salaryMax"
                    type="number"
                    value={formData.salaryMax || ''}
                    onChange={handleChange}
                    placeholder="e.g., 120000"
                    className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Professional Links */}
            <div>
              <h4 className="text-lg font-medium text-light-text dark:text-dark-text mb-4">Professional Links</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="linkedinUrl" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                    LinkedIn URL
                  </label>
                  <input
                    id="linkedinUrl"
                    name="linkedinUrl"
                    type="url"
                    value={formData.linkedinUrl || ''}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/yourprofile"
                    className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="githubUrl" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                    GitHub URL
                  </label>
                  <input
                    id="githubUrl"
                    name="githubUrl"
                    type="url"
                    value={formData.githubUrl || ''}
                    onChange={handleChange}
                    placeholder="https://github.com/yourusername"
                    className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label htmlFor="portfolioUrl" className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">
                  Portfolio URL
                </label>
                <input
                  id="portfolioUrl"
                  name="portfolioUrl"
                  type="url"
                  value={formData.portfolioUrl || ''}
                  onChange={handleChange}
                  placeholder="https://yourportfolio.com"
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
              <h3 className="text-2xl font-bold text-light-text dark:text-dark-text mb-2">Review Your Profile</h3>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">
                Please review your information before completing your profile
              </p>
            </div>

            <div className="bg-light-background dark:bg-dark-background rounded-lg p-6 space-y-6">
              {/* Basic Information */}
              <div>
                <h4 className="text-lg font-medium text-light-text dark:text-dark-text mb-3">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">Name:</span>
                    <p className="text-light-text dark:text-dark-text">
                      {formData.firstName || formData.lastName 
                        ? `${formData.firstName || ''} ${formData.lastName || ''}`.trim()
                        : 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">Location:</span>
                    <p className="text-light-text dark:text-dark-text">{formData.location || 'Not specified'}</p>
                  </div>
                  <div>
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">Phone:</span>
                    <p className="text-light-text dark:text-dark-text">{formData.phoneNumber || 'Not specified'}</p>
                  </div>
                </div>
                {formData.bio && (
                  <div className="mt-4">
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">Bio:</span>
                    <p className="text-light-text dark:text-dark-text text-sm mt-1">{formData.bio}</p>
                  </div>
                )}
              </div>

              {/* Skills */}
              {skills.length > 0 && (
                <div>
                  <h4 className="text-lg font-medium text-light-text dark:text-dark-text mb-3">Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 rounded-full text-sm bg-primary/10 text-primary border border-primary/20"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Job Types */}
              {jobTypes.length > 0 && (
                <div>
                  <h4 className="text-lg font-medium text-light-text dark:text-dark-text mb-3">Preferred Job Types</h4>
                  <div className="flex flex-wrap gap-2">
                    {jobTypes.map((jobType, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 rounded-full text-sm bg-secondary/10 text-secondary border border-secondary/20"
                      >
                        {jobType}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Preferred Locations */}
              {preferredLocations.length > 0 && (
                <div>
                  <h4 className="text-lg font-medium text-light-text dark:text-dark-text mb-3">Preferred Work Locations</h4>
                  <div className="flex flex-wrap gap-2">
                    {preferredLocations.map((location, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 rounded-full text-sm bg-accent/10 text-accent border border-accent/20"
                      >
                        {location}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Salary and Links */}
              <div>
                <h4 className="text-lg font-medium text-light-text dark:text-dark-text mb-3">Compensation & Links</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">Salary Range:</span>
                    <p className="text-light-text dark:text-dark-text">
                      {formData.salaryMin || formData.salaryMax
                        ? `$${formData.salaryMin?.toLocaleString() || '0'} - $${formData.salaryMax?.toLocaleString() || '∞'}`
                        : 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">LinkedIn:</span>
                    <p className="text-light-text dark:text-dark-text break-all">
                      {formData.linkedinUrl || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">GitHub:</span>
                    <p className="text-light-text dark:text-dark-text break-all">
                      {formData.githubUrl || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-light-text-secondary dark:text-dark-text-secondary">Portfolio:</span>
                    <p className="text-light-text dark:text-dark-text break-all">
                      {formData.portfolioUrl || 'Not provided'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-light-text dark:text-dark-text mb-2">Complete Your Profile</h1>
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
                onClick={currentStep === 1 ? handleSkip : prevStep}
                className="px-6 py-3 text-sm font-medium text-light-text dark:text-dark-text bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border rounded-lg hover:bg-light-surface dark:hover:bg-dark-surface focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                {currentStep === 1 ? 'Skip for Now' : 'Previous'}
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
                    disabled={isLoading}
                    className="px-8 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Completing Profile...
                      </>
                    ) : (
                      <>
                        <svg className="mr-2 w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Complete Profile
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

export default ProfileSetup; 