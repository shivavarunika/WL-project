import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileUpload } from './FileUpload';
import { Shield, User, Mail, Phone, Lock, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  govProofType: string;
  govProofFile: File | null;
}

const SignupPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState<SignupFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    govProofType: '',
    govProofFile: null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const govProofOptions = [
    { value: 'aadhar', label: 'Aadhar Card' },
    { value: 'pan', label: 'PAN Card' },
    { value: 'driving_license', label: 'Driving License' },
  ];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.govProofType) {
      newErrors.govProofType = 'Please select government proof type';
    }
    if (!formData.govProofFile) {
      newErrors.govProofFile = 'Please upload government proof document';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof SignupFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileUpload = (file: File) => {
    setFormData(prev => ({ ...prev, govProofFile: file }));
    if (errors.govProofFile) {
      const { govProofFile, ...rest } = errors;
      setErrors(rest);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Registration Successful!",
        description: "Please verify your account with OTP",
      });
      
      // Navigate to OTP verification page
      navigate('/verify-otp', { 
        state: { 
          email: formData.email, 
          phone: formData.phone,
          verificationStep: 'signup'
        } 
      });
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "Please try again later",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="w-full max-w-2xl">
        <Card className="auth-card">
          <CardHeader className="auth-header">
            <div className="flex items-center justify-center mb-2">
              <Shield className="w-8 h-8 text-primary-foreground" />
            </div>
            <CardTitle className="auth-title">Create Account</CardTitle>
            <p className="auth-subtitle">
              Secure registration with government verification
            </p>
          </CardHeader>
          
          <CardContent className="auth-form">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="auth-field-group">
                  <Label className="auth-label flex items-center gap-2">
                    <User className="w-4 h-4" />
                    First Name
                  </Label>
                  <Input
                    className="auth-input"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Enter your first name"
                  />
                  {errors.firstName && (
                    <p className="auth-error">{errors.firstName}</p>
                  )}
                </div>

                <div className="auth-field-group">
                  <Label className="auth-label">Last Name</Label>
                  <Input
                    className="auth-input"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Enter your last name"
                  />
                  {errors.lastName && (
                    <p className="auth-error">{errors.lastName}</p>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="auth-field-group">
                  <Label className="auth-label flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address
                  </Label>
                  <Input
                    type="email"
                    className="auth-input"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter your email"
                  />
                  {errors.email && (
                    <p className="auth-error">{errors.email}</p>
                  )}
                </div>

                <div className="auth-field-group">
                  <Label className="auth-label flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone Number
                  </Label>
                  <Input
                    type="tel"
                    className="auth-input"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Enter 10-digit phone number"
                  />
                  {errors.phone && (
                    <p className="auth-error">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Password Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    placeholder="Minimum 8 characters"
                  />
                  {errors.password && (
                    <p className="auth-error">{errors.password}</p>
                  )}
                </div>

                <div className="auth-field-group">
                  <Label className="auth-label">Confirm Password</Label>
                  <Input
                    type="password"
                    className="auth-input"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    placeholder="Repeat your password"
                  />
                  {errors.confirmPassword && (
                    <p className="auth-error">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              {/* Government Proof */}
              <div className="auth-field-group">
                <Label className="auth-label flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Government Proof Type
                </Label>
                <Select
                  value={formData.govProofType}
                  onValueChange={(value) => handleInputChange('govProofType', value)}
                >
                  <SelectTrigger className="auth-input">
                    <SelectValue placeholder="Select government proof type" />
                  </SelectTrigger>
                  <SelectContent>
                    {govProofOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.govProofType && (
                  <p className="auth-error">{errors.govProofType}</p>
                )}
              </div>

              <div className="auth-field-group">
                <Label className="auth-label">Upload Government Proof</Label>
                <FileUpload
                  onFileSelect={handleFileUpload}
                  accept=".pdf,.jpg,.jpeg,.png"
                  maxSize={5 * 1024 * 1024} // 5MB
                />
                {errors.govProofFile && (
                  <p className="auth-error">{errors.govProofFile}</p>
                )}
              </div>

              <Button
                type="submit"
                className="auth-button-primary"
                disabled={isLoading}
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>

              <div className="text-center">
                <span className="text-sm text-muted-foreground">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="auth-link"
                  >
                    Sign In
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

export default SignupPage;