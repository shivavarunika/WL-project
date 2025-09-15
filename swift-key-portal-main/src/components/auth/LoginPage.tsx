import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Captcha } from './Captcha';
import { Shield, Mail, Lock, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LoginFormData {
  email: string;
  password: string;
  captcha: string;
}

interface LocationState {
  message?: string;
  email?: string;
}

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const locationState = location.state as LocationState;
  
  const [formData, setFormData] = useState<LoginFormData>({
    email: locationState?.email || '',
    password: '',
    captcha: '',
  });

  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimeLeft, setLockTimeLeft] = useState(0);

  // Handle account lockout countdown
  useEffect(() => {
    if (lockTimeLeft > 0) {
      const timer = setTimeout(() => setLockTimeLeft(lockTimeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (isLocked && lockTimeLeft === 0) {
      setIsLocked(false);
      setAttemptCount(0);
    }
  }, [lockTimeLeft, isLocked]);

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginFormData> = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    if (!formData.captcha.trim()) {
      newErrors.captcha = 'Please enter the captcha';
    } else if (formData.captcha.toLowerCase() !== captchaValue.toLowerCase()) {
      newErrors.captcha = 'Captcha is incorrect';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof LoginFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCaptchaChange = (value: string) => {
    setCaptchaValue(value);
    // Clear captcha error when new captcha is generated
    if (errors.captcha) {
      setErrors(prev => ({ ...prev, captcha: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLocked) {
      toast({
        title: "Account Temporarily Locked",
        description: `Please wait ${lockTimeLeft} seconds before trying again`,
        variant: "destructive",
      });
      return;
    }

    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate login failure for demo (you can remove this in real implementation)
      const loginSuccess = Math.random() > 0.3; // 70% success rate for demo
      
      if (loginSuccess) {
        toast({
          title: "Login Successful!",
          description: "Welcome back!",
        });
        
        // Navigate to dashboard or home
        navigate('/dashboard');
      } else {
        throw new Error('Invalid credentials');
      }
      
    } catch (error) {
      const newAttemptCount = attemptCount + 1;
      setAttemptCount(newAttemptCount);
      
      if (newAttemptCount >= 3) {
        setIsLocked(true);
        setLockTimeLeft(300); // 5 minutes lockout
        toast({
          title: "Account Temporarily Locked",
          description: "Too many failed attempts. Please wait 5 minutes.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Login Failed",
          description: `Invalid credentials. ${3 - newAttemptCount} attempts remaining.`,
          variant: "destructive",
        });
      }
      
      // Clear form and regenerate captcha
      setFormData(prev => ({ ...prev, password: '', captcha: '' }));
      
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const formatLockTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="auth-container">
      <div className="w-full max-w-md">
        <Card className="auth-card">
          <CardHeader className="auth-header">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="auth-title">Sign In</CardTitle>
            <p className="auth-subtitle">
              Enter your credentials to access your account
            </p>
          </CardHeader>
          
          <CardContent className="auth-form">
            {/* Success message from signup */}
            {locationState?.message && (
              <Alert className="mb-6 border-success text-success">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{locationState.message}</AlertDescription>
              </Alert>
            )}

            {/* Account lockout warning */}
            {isLocked && (
              <Alert className="mb-6 border-destructive text-destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Account locked due to multiple failed attempts. 
                  Please wait {formatLockTime(lockTimeLeft)} before trying again.
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div className="auth-field-group">
                <Label className="auth-label flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email Address (Username)
                </Label>
                <Input
                  type="email"
                  className="auth-input"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="Enter your email address"
                  disabled={isLocked}
                />
                {errors.email && (
                  <p className="auth-error">{errors.email}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="auth-field-group">
                <Label className="auth-label flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Password
                </Label>
                <Input
                  type="password"
                  className="auth-input"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder="Enter your password"
                  disabled={isLocked}
                />
                {errors.password && (
                  <p className="auth-error">{errors.password}</p>
                )}
              </div>

              {/* Captcha */}
              <div className="auth-field-group">
                <Label className="auth-label">Security Verification</Label>
                <Captcha 
                  onChange={handleCaptchaChange}
                  disabled={isLocked}
                />
                <Input
                  type="text"
                  className="auth-input mt-2"
                  value={formData.captcha}
                  onChange={(e) => handleInputChange('captcha', e.target.value)}
                  placeholder="Enter the text shown above"
                  disabled={isLocked}
                />
                {errors.captcha && (
                  <p className="auth-error">{errors.captcha}</p>
                )}
              </div>

              {/* Forgot Password Link */}
              <div className="text-right">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="auth-link text-sm"
                  disabled={isLocked}
                >
                  Forgot your password?
                </button>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="auth-button-primary"
                disabled={isLoading || isLocked}
              >
                {isLoading ? 'Signing In...' : isLocked ? `Locked (${formatLockTime(lockTimeLeft)})` : 'Sign In'}
              </Button>

              {/* Attempt Counter */}
              {attemptCount > 0 && !isLocked && (
                <div className="text-center">
                  <p className="text-sm text-warning">
                    {attemptCount}/3 failed attempts
                  </p>
                </div>
              )}

              {/* Sign Up Link */}
              <div className="text-center">
                <span className="text-sm text-muted-foreground">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className="auth-link"
                    disabled={isLocked}
                  >
                    Create Account
                  </button>
                </span>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;