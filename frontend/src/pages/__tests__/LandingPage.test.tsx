import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import LandingPage from '../LandingPage';

// Mock the navigate function
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Helper function to render with router
const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('LandingPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('renders main heading correctly', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText('Track Your')).toBeInTheDocument();
    expect(screen.getByText('Next Move')).toBeInTheDocument();
  });

  test('renders navigation menu with correct links', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getAllByText('About')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Features')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Pricing')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Team')[0]).toBeInTheDocument();
  });

  test('renders login and register buttons in navigation', () => {
    renderWithRouter(<LandingPage />);
    const loginButtons = screen.getAllByText('Login');
    const signUpButtons = screen.getAllByText(/Sign Up|Start Free Today/);
    
    expect(loginButtons.length).toBeGreaterThan(0);
    expect(signUpButtons.length).toBeGreaterThan(0);
  });

  test('navigates to register page when Get Started button is clicked', () => {
    renderWithRouter(<LandingPage />);
    const getStartedButton = screen.getByText('Get Started Free');
    fireEvent.click(getStartedButton);
    expect(mockNavigate).toHaveBeenCalledWith('/register');
  });

  test('navigates to login page when Login button is clicked', () => {
    renderWithRouter(<LandingPage />);
    const loginButton = screen.getAllByText('Login')[0]; // Get the first Login button
    fireEvent.click(loginButton);
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('renders all feature sections', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText('About NextMove')).toBeInTheDocument();
    expect(screen.getByText('Powerful Features')).toBeInTheDocument();
    expect(screen.getByText('Choose Your Plan')).toBeInTheDocument();
    expect(screen.getByText('About the Team')).toBeInTheDocument();
  });

  test('renders pricing plans correctly', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText('Starter')).toBeInTheDocument();
    expect(screen.getByText('Professional')).toBeInTheDocument();
    expect(screen.getByText('Enterprise')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('$9')).toBeInTheDocument();
    expect(screen.getByText('$29')).toBeInTheDocument();
  });

  test('renders footer with correct information', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText(/© 2024 NextMove. All rights reserved./)).toBeInTheDocument();
    expect(screen.getByText(/Built with ❤️ for job seekers everywhere./)).toBeInTheDocument();
  });

  test('mobile menu functionality works correctly', () => {
    renderWithRouter(<LandingPage />);
    
    // Find and click the mobile menu button (hamburger icon)
    const mobileMenuButton = screen.getByRole('button', { name: /toggle mobile menu/i });
    fireEvent.click(mobileMenuButton);
    
    // Check that mobile navigation is visible by finding the mobile-specific About button
    const aboutButtons = screen.getAllByText('About');
    expect(aboutButtons.length).toBe(2); // One for desktop nav, one for mobile nav
    
    // Check that the mobile menu container exists and is visible
    const mobileNavContainer = screen.getByTestId('mobile-nav-menu');
    expect(mobileNavContainer).toBeInTheDocument();
  });

  test('scroll to section functionality works', () => {
    // Mock getElementById and scrollIntoView
    const mockElement = {
      scrollIntoView: vi.fn()
    } as unknown as HTMLElement;
    const mockGetElementById = vi.spyOn(document, 'getElementById').mockReturnValue(mockElement);

    renderWithRouter(<LandingPage />);
    
    const aboutLink = screen.getAllByText('About')[0];
    fireEvent.click(aboutLink);
    
    expect(mockGetElementById).toHaveBeenCalledWith('about');
    expect(mockElement.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
    
    mockGetElementById.mockRestore();
  });
}); 