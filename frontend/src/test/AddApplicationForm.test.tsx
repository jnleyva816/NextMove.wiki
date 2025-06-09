import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import AddApplicationForm from '../components/AddApplicationForm';
import { jobParsingService } from '../services/jobParsingService';

// Mock the services
vi.mock('../services/jobParsingService');
vi.mock('../services/authService', () => ({
  authService: {
    getToken: () => 'mock-token',
  },
}));

const mockJobParsingService = vi.mocked(jobParsingService);

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('AddApplicationForm - Stepper Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the stepper header with all steps', () => {
    renderWithRouter(<AddApplicationForm />);
    
    expect(screen.getByText('Job Discovery')).toBeInTheDocument();
    expect(screen.getByText('Job Details')).toBeInTheDocument();
    expect(screen.getByText('Compensation')).toBeInTheDocument();
    expect(screen.getByText('Application Status')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();
  });

  it('starts on step 1 (Job Discovery) with URL input', () => {
    renderWithRouter(<AddApplicationForm />);
    
    expect(screen.getByText('Let\'s Find Your Job')).toBeInTheDocument();
    expect(screen.getByLabelText(/job url/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /parse url/i })).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument();
  });

  it('shows Parse URL button and enables when URL is entered', async () => {
    renderWithRouter(<AddApplicationForm />);
    
    const urlInput = screen.getByLabelText(/job url/i);
    const parseButton = screen.getByRole('button', { name: /parse url/i });
    
    // Initially disabled
    expect(parseButton).toBeDisabled();
    
    // Enter URL
    fireEvent.change(urlInput, { target: { value: 'https://job-boards.greenhouse.io/pulley/jobs/4750336008' } });
    
    // Should be enabled now
    expect(parseButton).not.toBeDisabled();
  });

  it('successfully parses URL and shows success message', async () => {
    const mockParseResult = {
      successful: true,
      jobTitle: 'Frontend Engineer',
      company: 'Pulley',
      location: 'Remote',
      description: 'Pulley\'s mission is to make it easier for anyone to start a company...',
      compensation: 142500,
      compensationType: 'ANNUAL',
      source: 'GREENHOUSE',
    };

    mockJobParsingService.parseJobUrl.mockResolvedValue(mockParseResult);

    renderWithRouter(<AddApplicationForm />);
    
    const urlInput = screen.getByLabelText(/job url/i);
    const parseButton = screen.getByRole('button', { name: /parse url/i });
    
    // Enter URL and click parse
    fireEvent.change(urlInput, { target: { value: 'https://job-boards.greenhouse.io/pulley/jobs/4750336008' } });
    fireEvent.click(parseButton);
    
    // Wait for success message
    await waitFor(() => {
      expect(screen.getByText(/successfully parsed job information from GREENHOUSE parser/i)).toBeInTheDocument();
    });
  });

  it('navigates to step 2 when Next Step is clicked', async () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Start on step 1
    expect(screen.getByText('Let\'s Find Your Job')).toBeInTheDocument();
    
    // Click Next Step
    const nextButton = screen.getByRole('button', { name: /next step/i });
    fireEvent.click(nextButton);
    
    // Should be on step 2
    expect(screen.getByText('Job Details')).toBeInTheDocument();
    expect(screen.getByText('Tell us about the company and position')).toBeInTheDocument();
    expect(screen.getByText('Step 2 of 5')).toBeInTheDocument();
  });

  it('shows company and job title fields on step 2', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Navigate to step 2
    const nextButton = screen.getByRole('button', { name: /next step/i });
    fireEvent.click(nextButton);
    
    // Check step 2 fields
    expect(screen.getByLabelText(/company/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/job title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/location/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/job description/i)).toBeInTheDocument();
  });

  it('requires company and job title to proceed from step 2', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Navigate to step 2
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    
    // Next button should be disabled initially
    const nextButton = screen.getByRole('button', { name: /next step/i });
    expect(nextButton).toBeDisabled();
    
    // Fill company but not job title
    const companyInput = screen.getByLabelText(/company/i);
    fireEvent.change(companyInput, { target: { value: 'Test Company' } });
    expect(nextButton).toBeDisabled();
    
    // Fill job title
    const jobTitleInput = screen.getByLabelText(/job title/i);
    fireEvent.change(jobTitleInput, { target: { value: 'Software Engineer' } });
    expect(nextButton).not.toBeDisabled();
  });

  it('shows compensation fields on step 3', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Navigate to step 3
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 2
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 3
    
    expect(screen.getByText('Compensation & Level')).toBeInTheDocument();
    expect(screen.getByLabelText(/annual compensation/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/experience level/i)).toBeInTheDocument();
  });

  it('shows status fields on step 4', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Navigate to step 4
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 2
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 3
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 4
    
    expect(screen.getByText('Application Status')).toBeInTheDocument();
    expect(screen.getByLabelText(/current status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/application date/i)).toBeInTheDocument();
  });

  it('shows review summary on step 5', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Navigate to step 5
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 2
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 3
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 4
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 5
    
    expect(screen.getByText('Review Your Application')).toBeInTheDocument();
    expect(screen.getByText('Please review all the details before submitting')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit application/i })).toBeInTheDocument();
  });

  it('allows navigation back to previous steps', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Navigate forward
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 2
    fireEvent.click(screen.getByRole('button', { name: /next step/i })); // Step 3
    
    expect(screen.getByText('Step 3 of 5')).toBeInTheDocument();
    
    // Navigate back
    fireEvent.click(screen.getByRole('button', { name: /previous/i }));
    expect(screen.getByText('Step 2 of 5')).toBeInTheDocument();
    
    fireEvent.click(screen.getByRole('button', { name: /previous/i }));
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument();
  });

  it('shows loading state during parsing', async () => {
    const mockParseResult = {
      successful: true,
      jobTitle: 'Test Job',
      company: 'Test Company',
    };

    // Create a promise that we can control
    let resolvePromise: (value: typeof mockParseResult) => void;
    const promise = new Promise<typeof mockParseResult>((resolve) => {
      resolvePromise = resolve;
    });

    mockJobParsingService.parseJobUrl.mockReturnValue(promise);

    renderWithRouter(<AddApplicationForm />);
    
    const urlInput = screen.getByLabelText(/job url/i);
    const parseButton = screen.getByRole('button', { name: /parse url/i });
    
    // Enter URL and click parse
    fireEvent.change(urlInput, { target: { value: 'https://example.com/job' } });
    fireEvent.click(parseButton);
    
    // Should show loading state
    expect(screen.getByText(/parsing\.\.\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /parsing\.\.\./i })).toBeDisabled();
    
    // Resolve the promise
    resolvePromise!(mockParseResult);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText(/parsing\.\.\./i)).not.toBeInTheDocument();
    });
  });

  it('shows error message when parsing fails', async () => {
    const mockParseResult = {
      successful: false,
      errorMessage: 'Failed to extract job information',
      source: 'UNKNOWN',
    };

    mockJobParsingService.parseJobUrl.mockResolvedValue(mockParseResult);

    renderWithRouter(<AddApplicationForm />);
    
    const urlInput = screen.getByLabelText(/job url/i);
    const parseButton = screen.getByRole('button', { name: /parse url/i });
    
    // Enter URL and click parse
    fireEvent.change(urlInput, { target: { value: 'https://invalid-url.com' } });
    fireEvent.click(parseButton);
    
    // Wait for error to show
    await waitFor(() => {
      expect(screen.getByText(/failed to extract job information/i)).toBeInTheDocument();
    });
  });

  it('completes full form flow and shows submit button', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Step 1: Skip URL parsing
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    
    // Step 2: Fill required fields
    fireEvent.change(screen.getByLabelText(/company/i), { target: { value: 'Test Company' } });
    fireEvent.change(screen.getByLabelText(/job title/i), { target: { value: 'Software Engineer' } });
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    
    // Step 3: Skip compensation
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    
    // Step 4: Status is pre-filled
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    
    // Step 5: Review and submit
    expect(screen.getByText('Review Your Application')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit application/i })).toBeInTheDocument();
    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
  });

  it('shows step completion indicators', () => {
    renderWithRouter(<AddApplicationForm />);
    
    // Step 1 should be active (highlighted)
    const step1 = screen.getByText('1');
    expect(step1.closest('div')).toHaveClass('bg-primary');
    
    // Navigate to step 2
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    
    // Step 1 should now show checkmark (completed)
    expect(screen.getByText('Job Discovery').closest('div')?.querySelector('svg')).toBeInTheDocument();
  });
}); 