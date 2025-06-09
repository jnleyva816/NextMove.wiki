import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function OAuth2Success() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const handleOAuthSuccess = async () => {
      try {
        const token = searchParams.get('token');
        
        if (token) {
          // Token provided in URL (from custom success handler)
          localStorage.setItem('token', token);
          console.log('OAuth2 token received and stored');
          navigate('/dashboard');
        } else {
          // No token in URL, try to get it from the backend
          console.log('No token in URL, attempting to get token from backend...');
          
          const response = await fetch('http://localhost:8080/api/auth/oauth2/token', {
            method: 'GET',
            credentials: 'include', // Include cookies for OAuth2 session
            headers: {
              'Accept': 'application/json',
            },
          });

          if (response.ok) {
            const data = await response.json();
            if (data.token) {
              localStorage.setItem('token', data.token);
              console.log('OAuth2 token retrieved from backend and stored');
              navigate('/dashboard');
            } else {
              throw new Error('No token received from backend');
            }
          } else {
            throw new Error('Failed to get token from backend');
          }
        }
      } catch (error) {
        console.error('OAuth2 success handling failed:', error);
        navigate('/login?error=OAuth authentication failed');
      }
    };

    handleOAuthSuccess();
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary mb-4">NextMove</h1>
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="text-lg text-light-text dark:text-dark-text">
              Completing sign in...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OAuth2Success; 