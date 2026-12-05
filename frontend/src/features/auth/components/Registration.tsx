import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import {
  useRegisterUserMutation,
  useGoogleLoginMutation,
  useLazyGetLoggedUserQuery,
} from '@/api/userAuthService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Loader2,
  Mail,
  Lock,
  User,
  AlertCircle,
  Check,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppDispatch } from 'src/app/hooks';
import { setCredentials, setGuestMode } from '../authSlice';
import { setToken } from '@/api/auth';
import { AuthResponse } from '@/types/common-types';
import { handleFormError, handleAuthError } from '@/utils/errorHandler';
import { clearGuestMode } from '@/lib/guestMode';

export default function Registration() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPassword2, setRegisterPassword2] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

  const [register, { isLoading: isRegisterLoading }] =
    useRegisterUserMutation();
  const [googleLogin, { isLoading: isGoogleLoginLoading }] =
    useGoogleLoginMutation();

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');
    setSuccessMessage('');

    if (registerPassword !== registerPassword2) {
      setRegisterError("Passwords don't match.");
      return;
    }

    if (!acceptTerms) {
      setRegisterError('You must accept the terms and conditions.');
      return;
    }

    try {
      const userData = await register({
        email: registerEmail,
        name: registerName,
        password: registerPassword,
        password2: registerPassword2,
        tc: acceptTerms,
      }).unwrap();

      handleAuthSuccess(userData);
      setSuccessMessage('Registration successful!');
    } catch (error: unknown) {
      setRegisterError(handleFormError(error));
    }
  };

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (response.credential) {
      setRegisterError('');
      setSuccessMessage('');

      try {
        const userData = await googleLogin({
          token: response.credential,
        }).unwrap();
        handleAuthSuccess(userData);
        setSuccessMessage('Google registration successful!');
      } catch (error: unknown) {
        setRegisterError(handleAuthError(error));
      }
    } else {
      setRegisterError('No credential received from Google.');
    }
  };

  const handleGoogleFailure = () => {
    console.error('Google registration failed');
    setRegisterError(
      'Google registration failed. Please try again or use email/password registration.'
    );
  };

  const [getLoggedUser] = useLazyGetLoggedUserQuery();

  const handleAuthSuccess = async (userData: AuthResponse) => {
    setToken(userData.token.access);
    clearGuestMode();
    dispatch(setGuestMode(false));

    // Fetch logged in user data
    const user = await getLoggedUser().unwrap();

    // Update Redux state with access token and user data
    dispatch(
      setCredentials({
        access: userData.token.access,
        user: user,
      })
    );

    navigate('/');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-5 font-mono"
    >
      <div className="space-y-1">
        <h2 className="text-base font-mono font-black uppercase tracking-wider text-foreground">
          Create Your Account
        </h2>
        <p className="text-[11px] font-mono text-muted-foreground">
          Create an account to access the full real-time demo experience
        </p>
      </div>

      <form onSubmit={handleRegisterSubmit} className="space-y-4">
        {registerError && (
          <Alert
            variant="destructive"
            className="rounded-none border border-rose-600/40 dark:border-rose-400/40 bg-background text-rose-600 dark:text-rose-400"
          >
            <AlertCircle className="w-4 h-4" />
            <AlertDescription className="text-xs font-mono">
              {registerError}
            </AlertDescription>
          </Alert>
        )}

        {successMessage && (
          <Alert className="rounded-none border border-emerald-600/40 dark:border-emerald-400/40 bg-background text-emerald-600 dark:text-emerald-400">
            <Check className="w-4 h-4" />
            <AlertDescription className="text-xs font-mono">
              {successMessage}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label
            htmlFor="registerName"
            className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
          >
            Full Name
          </Label>
          <div className="relative group">
            <User className="absolute w-3.5 h-3.5 transition-colors left-3 top-2.5 text-muted-foreground group-focus-within:text-foreground" />
            <Input
              id="registerName"
              placeholder="John Doe"
              value={registerName}
              onChange={e => setRegisterName(e.target.value)}
              required
              className="pl-9 h-9 rounded-none shadow-none border border-border/80 bg-background font-mono text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="registerEmail"
            className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
          >
            Email Address
          </Label>
          <div className="relative group">
            <Mail className="absolute w-3.5 h-3.5 transition-colors left-3 top-2.5 text-muted-foreground group-focus-within:text-foreground" />
            <Input
              id="registerEmail"
              type="email"
              placeholder="you@example.com"
              value={registerEmail}
              onChange={e => setRegisterEmail(e.target.value)}
              required
              className="pl-9 h-9 rounded-none shadow-none border border-border/80 bg-background font-mono text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="registerPassword"
            className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
          >
            Password
          </Label>
          <div className="relative group">
            <Lock className="absolute w-3.5 h-3.5 transition-colors left-3 top-2.5 text-muted-foreground group-focus-within:text-foreground" />
            <Input
              id="registerPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Choose a strong password"
              value={registerPassword}
              onChange={e => setRegisterPassword(e.target.value)}
              required
              className="pl-9 pr-9 h-9 rounded-none shadow-none border border-border/80 bg-background font-mono text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute transition-colors right-3 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <p className="text-[10px] font-mono text-muted-foreground">
            At least 8 characters recommended
          </p>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="registerPassword2"
            className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
          >
            Confirm Password
          </Label>
          <div className="relative group">
            <Lock className="absolute w-3.5 h-3.5 transition-colors left-3 top-2.5 text-muted-foreground group-focus-within:text-foreground" />
            <Input
              id="registerPassword2"
              type={showPassword2 ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={registerPassword2}
              onChange={e => setRegisterPassword2(e.target.value)}
              required
              className="pl-9 pr-9 h-9 rounded-none shadow-none border border-border/80 bg-background font-mono text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground"
            />
            <button
              type="button"
              onClick={() => setShowPassword2(!showPassword2)}
              className="absolute transition-colors right-3 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label={showPassword2 ? 'Hide password' : 'Show password'}
            >
              {showPassword2 ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-start p-3 space-x-3 border rounded-none bg-background border-border/80">
          <Checkbox
            id="terms"
            checked={acceptTerms}
            onCheckedChange={checked => setAcceptTerms(checked as boolean)}
            required
            className="mt-0.5 rounded-none"
          />
          <Label
            htmlFor="terms"
            className="text-[11px] font-mono leading-relaxed cursor-pointer text-muted-foreground"
          >
            I agree to the{' '}
            <a
              href="/terms"
              className="font-bold text-foreground underline hover:text-foreground/80"
            >
              Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="/privacy"
              className="font-bold text-foreground underline hover:text-foreground/80"
            >
              Privacy Policy
            </a>
          </Label>
        </div>

        <Button
          type="submit"
          className="w-full h-9 rounded-none font-mono text-xs font-bold uppercase tracking-wider bg-foreground text-background hover:bg-foreground/90 shadow-none cursor-pointer"
          disabled={isRegisterLoading}
        >
          {isRegisterLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
              Creating your account...
            </>
          ) : (
            <>Create Account →</>
          )}
        </Button>
      </form>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center text-[10px] font-mono uppercase tracking-wider">
          <span className="px-2 bg-background text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>

      <div className="w-full">
        {isGoogleLoginLoading ? (
          <div className="flex items-center justify-center p-3 border rounded-none border-border/80 bg-background">
            <Loader2 className="w-4 h-4 mr-2 animate-spin text-foreground" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              Connecting to Google...
            </span>
          </div>
        ) : (
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleFailure}
              useOneTap
              type="standard"
              theme="filled_black"
              size="large"
              shape="rectangular"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
