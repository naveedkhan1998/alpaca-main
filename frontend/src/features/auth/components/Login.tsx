import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import {
  useLoginUserMutation,
  useGoogleLoginMutation,
  useLazyGetLoggedUserQuery,
} from '@/api/userAuthService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Loader2,
  Mail,
  Lock,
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
import { handleAuthError } from '@/utils/errorHandler';
import { clearGuestMode } from '@/lib/guestMode';

interface FormData {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [loginUser, { isLoading: isLoginLoading }] = useLoginUserMutation();
  const [googleLogin, { isLoading: isGoogleLoginLoading }] =
    useGoogleLoginMutation();

  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prevData => ({ ...prevData, [id]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage('');

    if (!formData.email || !formData.password) {
      setError('Please fill in both fields.');
      return;
    }

    try {
      const userData = await loginUser(formData).unwrap();
      handleAuthSuccess(userData);
      setSuccessMessage('Login successful!');
    } catch (error) {
      setError(handleAuthError(error));
    }
  };

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (response.credential) {
      setError('');
      setSuccessMessage('');

      try {
        const userData = await googleLogin({
          token: response.credential,
        }).unwrap();
        handleAuthSuccess(userData);
        setSuccessMessage('Google login successful!');
      } catch (error) {
        setError(handleAuthError(error));
      }
    } else {
      setError('No credential received from Google.');
    }
  };

  const handleGoogleFailure = () => {
    console.error('Google login failed');
    setError(
      'Google login failed. Please try again or use email/password login.'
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
          Welcome Back
        </h2>
        <p className="text-[11px] font-mono text-muted-foreground">
          Sign in to unlock real-time streaming and watchlist management
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert
            variant="destructive"
            className="rounded-none border border-rose-600/40 dark:border-rose-400/40 bg-background text-rose-600 dark:text-rose-400"
          >
            <AlertCircle className="w-4 h-4" />
            <AlertDescription className="text-xs font-mono">
              {error}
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
            htmlFor="email"
            className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
          >
            Email Address
          </Label>
          <div className="relative group">
            <Mail className="absolute w-3.5 h-3.5 transition-colors left-3 top-2.5 text-muted-foreground group-focus-within:text-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              className="pl-9 h-9 rounded-none shadow-none border border-border/80 bg-background font-mono text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground"
              disabled={isLoginLoading}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="password"
              className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
            >
              Password
            </Label>
            <a
              href="#"
              className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground underline"
            >
              Forgot password?
            </a>
          </div>
          <div className="relative group">
            <Lock className="absolute w-3.5 h-3.5 transition-colors left-3 top-2.5 text-muted-foreground group-focus-within:text-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              className="pl-9 pr-9 h-9 rounded-none shadow-none border border-border/80 bg-background font-mono text-xs focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground"
              disabled={isLoginLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute transition-colors right-3 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              disabled={isLoginLoading}
            >
              {showPassword ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-9 rounded-none font-mono text-xs font-bold uppercase tracking-wider bg-foreground text-background hover:bg-foreground/90 shadow-none cursor-pointer"
          disabled={isLoginLoading}
        >
          {isLoginLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
              Signing you in...
            </>
          ) : (
            <>Sign In →</>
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
};

export default Login;
