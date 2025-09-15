import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Mail, Phone, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LocationState {
  email: string;
  phone: string;
  verificationStep: 'signup' | 'login';
}

const OtpVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const locationState = location.state as LocationState;
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const [verificationType, setVerificationType] = useState<'email' | 'phone'>('email');
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if no state
  useEffect(() => {
    if (!locationState?.email || !locationState?.phone) {
      navigate('/signup');
    }
  }, [locationState, navigate]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevent multiple digits
    if (!/^[0-9]*$/.test(value)) return; // Only numbers

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text');
    const digits = pasteData.replace(/\D/g, '').slice(0, 6);
    
    const newOtp = [...otp];
    for (let i = 0; i < digits.length; i++) {
      newOtp[i] = digits[i];
    }
    setOtp(newOtp);

    // Focus the next empty input or last input
    const nextIndex = Math.min(digits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerifyOtp = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter all 6 digits",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Verification Successful!",
        description: "Your account has been verified",
      });

      if (locationState.verificationStep === 'signup') {
        // Redirect to login after successful signup verification
        navigate('/login', { 
          state: { 
            message: 'Account created successfully! Please log in.',
            email: locationState.email 
          } 
        });
      } else {
        // Redirect to dashboard or home after login verification
        navigate('/dashboard');
      }
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "Invalid OTP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "OTP Sent!",
        description: `New OTP sent to your ${verificationType}`,
      });
      
      setTimeLeft(300);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (error) {
      toast({
        title: "Failed to send OTP",
        description: "Please try again later",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const switchVerificationType = () => {
    setVerificationType(verificationType === 'email' ? 'phone' : 'email');
    setOtp(['', '', '', '', '', '']);
    setTimeLeft(300);
    setCanResend(false);
    inputRefs.current[0]?.focus();
  };

  if (!locationState) return null;

  return (
    <div className="auth-container">
      <div className="w-full max-w-md">
        <Card className="auth-card">
          <CardHeader className="auth-header">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="auth-title">Verify Your Account</CardTitle>
            <p className="auth-subtitle">
              Enter the 6-digit code sent to your {verificationType}
            </p>
          </CardHeader>
          
          <CardContent className="auth-form">
            <div className="space-y-6">
              {/* Verification Method Display */}
              <div className="text-center p-4 bg-primary-light rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  {verificationType === 'email' ? (
                    <Mail className="w-5 h-5 text-primary" />
                  ) : (
                    <Phone className="w-5 h-5 text-primary" />
                  )}
                </div>
                <p className="text-sm font-medium text-foreground">
                  Code sent to:
                </p>
                <p className="text-sm text-muted-foreground">
                  {verificationType === 'email' 
                    ? locationState.email.replace(/(.{3})(.*)(@.*)/, '$1***$3')
                    : locationState.phone.replace(/(.{3})(.*)(.{2})/, '$1****$3')
                  }
                </p>
              </div>

              {/* OTP Input */}
              <div className="space-y-4">
                <div className="otp-container" onPaste={handlePaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      className="otp-input"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      maxLength={1}
                    />
                  ))}
                </div>

                {/* Timer */}
                <div className="text-center">
                  {timeLeft > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Time remaining: {formatTime(timeLeft)}
                    </p>
                  ) : (
                    <p className="text-sm text-destructive">
                      OTP expired. Please request a new one.
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button
                  onClick={handleVerifyOtp}
                  className="auth-button-primary"
                  disabled={isLoading || otp.join('').length !== 6}
                >
                  {isLoading ? 'Verifying...' : 'Verify OTP'}
                </Button>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={handleResendOtp}
                    disabled={!canResend || isLoading}
                    className="flex-1"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Resend OTP
                  </Button>

                  <Button
                    variant="outline"
                    onClick={switchVerificationType}
                    className="flex-1"
                    disabled={isLoading}
                  >
                    {verificationType === 'email' ? (
                      <>
                        <Phone className="w-4 h-4 mr-2" />
                        Use Phone
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 mr-2" />
                        Use Email
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Back to signup */}
              <div className="text-center">
                <span className="text-sm text-muted-foreground">
                  Need to change details?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className="auth-link"
                  >
                    Back to Registration
                  </button>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OtpVerification;