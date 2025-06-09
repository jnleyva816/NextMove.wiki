import { useState, useEffect, useRef } from 'react';
import MenuBar from '../components/MenuBar';
import { profileService, ProfileResponse, ProfileUpdateRequest } from '../services/profileService';

function Profile() {
  const [profileData, setProfileData] = useState<ProfileResponse | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Temporary state for editing
  const [editForm, setEditForm] = useState<ProfileUpdateRequest>({});

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const data = await profileService.getProfile();
      setProfileData(data);
      setEditForm({
        username: data.username,
        email: data.email,
        firstName: data.profile.firstName || '',
        lastName: data.profile.lastName || '',
        bio: data.profile.bio || '',
        location: data.profile.location || '',
        skills: data.profile.skills || '',
        jobTypes: data.profile.jobTypes || '',
        preferredLocations: data.profile.preferredLocations || '',
        salaryMin: data.profile.salaryMin || undefined,
        salaryMax: data.profile.salaryMax || undefined,
        linkedinUrl: data.profile.linkedinUrl || '',
        githubUrl: data.profile.githubUrl || '',
        portfolioUrl: data.profile.portfolioUrl || '',
        phoneNumber: data.profile.phoneNumber || '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProfileUpdateRequest, value: string | number | undefined) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    setError('');

    try {
      const updatedProfile = await profileService.updateProfile(editForm);
      setProfileData(updatedProfile);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setUploadLoading(true);
    setError('');

    try {
      const updatedProfile = await profileService.uploadProfilePicture(file);
      setProfileData(updatedProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload profile picture');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleCancel = () => {
    if (profileData) {
      setEditForm({
        username: profileData.username,
        email: profileData.email,
        firstName: profileData.profile.firstName || '',
        lastName: profileData.profile.lastName || '',
        bio: profileData.profile.bio || '',
        location: profileData.profile.location || '',
        skills: profileData.profile.skills || '',
        jobTypes: profileData.profile.jobTypes || '',
        preferredLocations: profileData.profile.preferredLocations || '',
        salaryMin: profileData.profile.salaryMin || undefined,
        salaryMax: profileData.profile.salaryMax || undefined,
        linkedinUrl: profileData.profile.linkedinUrl || '',
        githubUrl: profileData.profile.githubUrl || '',
        portfolioUrl: profileData.profile.portfolioUrl || '',
        phoneNumber: profileData.profile.phoneNumber || '',
      });
    }
    setIsEditing(false);
  };

  // Helper functions for parsing array data
  const parseSkills = () => profileService.parseSkills(profileData?.profile.skills);
  const parseJobTypes = () => profileService.parseJobTypes(profileData?.profile.jobTypes);
  const parsePreferredLocations = () => profileService.parsePreferredLocations(profileData?.profile.preferredLocations);

  const getUserInitials = () => {
    if (!profileData) return 'U';
    
    const firstName = profileData.profile?.firstName;
    const lastName = profileData.profile?.lastName;
    const username = profileData.username;
    
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    } else if (firstName) {
      return firstName.charAt(0).toUpperCase();
    } else if (username) {
      return username.charAt(0).toUpperCase();
    }
    
    return 'U';
  };

  const getDisplayName = () => {
    if (!profileData) return 'User';
    
    const { firstName, lastName } = profileData.profile;
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (lastName) {
      return lastName;
    }
    return profileData.username;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        <MenuBar />
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center py-12">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <span className="text-light-text dark:text-dark-text">Loading profile...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        <MenuBar />
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <div className="text-red-600 dark:text-red-400 text-lg font-medium">Failed to load profile</div>
              <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">Please try refreshing the page</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background">
      <MenuBar />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-lg p-4">
            <div className="flex">
              <svg className="flex-shrink-0 w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800 dark:text-red-400">Error</h3>
                <div className="mt-1 text-sm text-red-700 dark:text-red-300">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* Hero Profile Section */}
        <div className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 dark:from-primary/10 dark:via-secondary/10 dark:to-accent/10 rounded-2xl p-8 mb-8 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
              <defs>
                <pattern id="hero-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                  <rect x="0" y="0" width="4" height="4" className="text-primary"/>
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#hero-pattern)"/>
            </svg>
          </div>

          <div className="relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-6 sm:space-y-0 sm:space-x-8">
              {/* Profile Picture */}
              <div className="relative group">
                <div className="h-32 w-32 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center overflow-hidden shadow-lg ring-4 ring-white dark:ring-dark-surface">
                  {profileData?.profile?.profilePicture ? (
                    <img 
                      src={profileData.profile.profilePicture} 
                      alt="Profile" 
                      className="h-32 w-32 object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-4xl">{getUserInitials()}</span>
                  )}
                </div>
                
                {/* Edit Profile Picture Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadLoading}
                  className="absolute -bottom-2 -right-2 bg-primary text-white p-2 rounded-full shadow-lg hover:bg-primary/90 transition-colors disabled:opacity-50 group-hover:scale-110"
                >
                  {uploadLoading ? (
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleProfilePictureUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h1 className="text-3xl font-bold text-light-text dark:text-dark-text mb-2">
                      {getDisplayName()}
                    </h1>
                    <p className="text-lg text-light-text-secondary dark:text-dark-text-secondary mb-1">
                      @{profileData.username}
                    </p>
                    {profileData.profile.location && (
                      <div className="flex items-center text-light-text-secondary dark:text-dark-text-secondary mb-4">
                        <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {profileData.profile.location}
                      </div>
                    )}
                    {profileData.profile.bio && (
                      <p className="text-light-text dark:text-dark-text leading-relaxed max-w-2xl">
                        {profileData.profile.bio}
                      </p>
                    )}
                  </div>

                  {/* Edit Button */}
                  <button
                    onClick={() => isEditing ? handleCancel() : setIsEditing(true)}
                    className="mt-4 sm:mt-0 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-medium transition-all hover:scale-105 shadow-lg"
                    disabled={saveLoading}
                  >
                    {isEditing ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Content Cards */}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Basic Information Card */}
            <div className="bg-light-surface dark:bg-dark-surface rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-primary/10 rounded-lg mr-3">
                  <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Basic Information</h2>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Username</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.username || ''}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      />
                    ) : (
                      <p className="text-light-text dark:text-dark-text font-medium">{profileData.username}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Email</label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editForm.email || ''}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      />
                    ) : (
                      <p className="text-light-text dark:text-dark-text font-medium">{profileData.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">First Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.firstName || ''}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      />
                    ) : (
                      <p className="text-light-text dark:text-dark-text font-medium">{profileData.profile.firstName || 'Not set'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Last Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.lastName || ''}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      />
                    ) : (
                      <p className="text-light-text dark:text-dark-text font-medium">{profileData.profile.lastName || 'Not set'}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Location</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.location || ''}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                    />
                  ) : (
                    <p className="text-light-text dark:text-dark-text font-medium">{profileData.profile.location || 'Not set'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Bio</label>
                  {isEditing ? (
                    <textarea
                      value={editForm.bio || ''}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      rows={4}
                      className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      placeholder="Tell us about yourself..."
                    />
                  ) : (
                    <p className="text-light-text dark:text-dark-text">{profileData.profile.bio || 'No bio provided'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Skills & Expertise Card */}
            <div className="bg-light-surface dark:bg-dark-surface rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-secondary/10 rounded-lg mr-3">
                  <svg className="h-5 w-5 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Skills & Expertise</h2>
              </div>

              <div>
                {isEditing ? (
                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Skills</label>
                    <input
                      type="text"
                      value={editForm.skills || ''}
                      onChange={(e) => handleInputChange('skills', e.target.value)}
                      className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      placeholder="React, TypeScript, Node.js (comma-separated)"
                    />
                    <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">Separate skills with commas</p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {parseSkills().length > 0 ? parseSkills().map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors"
                      >
                        {skill}
                      </span>
                    )) : (
                      <div className="text-center py-8 text-light-text-secondary dark:text-dark-text-secondary">
                        <svg className="mx-auto h-12 w-12 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        <p>No skills listed</p>
                        <p className="text-sm">Add your technical skills to showcase your expertise</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Job Preferences Card */}
            <div className="bg-light-surface dark:bg-dark-surface rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-accent/10 rounded-lg mr-3">
                  <svg className="h-5 w-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Job Preferences</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-3">Job Types</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.jobTypes || ''}
                      onChange={(e) => handleInputChange('jobTypes', e.target.value)}
                      className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      placeholder="Full-time, Remote, Hybrid (comma-separated)"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {parseJobTypes().length > 0 ? parseJobTypes().map((type) => (
                        <span
                          key={type}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-secondary/10 text-secondary border border-secondary/20 hover:bg-secondary/20 transition-colors"
                        >
                          {type}
                        </span>
                      )) : <span className="text-light-text-secondary dark:text-dark-text-secondary">No job types specified</span>}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-3">Preferred Locations</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.preferredLocations || ''}
                      onChange={(e) => handleInputChange('preferredLocations', e.target.value)}
                      className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      placeholder="San Francisco, Remote, New York (comma-separated)"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {parsePreferredLocations().length > 0 ? parsePreferredLocations().map((location) => (
                        <span
                          key={location}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent/10 text-accent border border-accent/20 hover:bg-accent/20 transition-colors"
                        >
                          {location}
                        </span>
                      )) : <span className="text-light-text-secondary dark:text-dark-text-secondary">No location preferences set</span>}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-3">Salary Range</label>
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-light-text-secondary dark:text-dark-text-secondary mb-1">Minimum</label>
                        <input
                          type="number"
                          value={editForm.salaryMin || ''}
                          onChange={(e) => handleInputChange('salaryMin', e.target.value ? parseInt(e.target.value) : undefined)}
                          className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                          placeholder="80000"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-light-text-secondary dark:text-dark-text-secondary mb-1">Maximum</label>
                        <input
                          type="number"
                          value={editForm.salaryMax || ''}
                          onChange={(e) => handleInputChange('salaryMax', e.target.value ? parseInt(e.target.value) : undefined)}
                          className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                          placeholder="120000"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="bg-light-background dark:bg-dark-background rounded-lg p-4">
                      <div className="flex items-center">
                        <svg className="h-5 w-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                        <span className="text-light-text dark:text-dark-text font-medium">
                          {profileData.profile.salaryMin && profileData.profile.salaryMax
                            ? `$${profileData.profile.salaryMin.toLocaleString()} - $${profileData.profile.salaryMax.toLocaleString()}`
                            : 'Salary range not specified'
                          }
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Contact & Links Card */}
            <div className="bg-light-surface dark:bg-dark-surface rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-primary/10 rounded-lg mr-3">
                  <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Contact & Links</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Phone Number</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editForm.phoneNumber || ''}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                      placeholder="+1 (555) 123-4567"
                    />
                  ) : (
                    <p className="text-light-text dark:text-dark-text font-medium">{profileData.profile.phoneNumber || 'Not provided'}</p>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">LinkedIn</label>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editForm.linkedinUrl || ''}
                        onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                        className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                        placeholder="https://linkedin.com/in/yourname"
                      />
                    ) : (
                      profileData.profile.linkedinUrl ? (
                        <a href={profileData.profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-primary hover:text-primary/80 font-medium hover:underline">
                          <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                          </svg>
                          LinkedIn Profile
                        </a>
                      ) : (
                        <p className="text-light-text-secondary dark:text-dark-text-secondary">Not provided</p>
                      )
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">GitHub</label>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editForm.githubUrl || ''}
                        onChange={(e) => handleInputChange('githubUrl', e.target.value)}
                        className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                        placeholder="https://github.com/yourname"
                      />
                    ) : (
                      profileData.profile.githubUrl ? (
                        <a href={profileData.profile.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-primary hover:text-primary/80 font-medium hover:underline">
                          <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                          </svg>
                          GitHub Profile
                        </a>
                      ) : (
                        <p className="text-light-text-secondary dark:text-dark-text-secondary">Not provided</p>
                      )
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">Portfolio</label>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editForm.portfolioUrl || ''}
                        onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                        className="w-full rounded-lg border-light-border dark:border-dark-border bg-light-background dark:bg-dark-background text-light-text dark:text-dark-text shadow-sm focus:border-primary focus:ring-primary transition-colors"
                        placeholder="https://yourportfolio.com"
                      />
                    ) : (
                      profileData.profile.portfolioUrl ? (
                        <a href={profileData.profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-primary hover:text-primary/80 font-medium hover:underline">
                          <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
                          </svg>
                          Portfolio Website
                        </a>
                      ) : (
                        <p className="text-light-text-secondary dark:text-dark-text-secondary">Not provided</p>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Save/Cancel Buttons - Full Width */}
          {isEditing && (
            <div className="mt-8 bg-light-surface dark:bg-dark-surface rounded-2xl shadow-lg p-6">
              <div className="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saveLoading}
                  className="px-6 py-3 border border-light-border dark:border-dark-border rounded-xl text-light-text dark:text-dark-text bg-light-background dark:bg-dark-background hover:bg-light-surface dark:hover:bg-dark-surface font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-8 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium transition-all hover:scale-105 shadow-lg disabled:opacity-50 disabled:hover:scale-100"
                >
                  {saveLoading ? (
                    <div className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </div>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default Profile; 