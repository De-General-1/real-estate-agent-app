import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useNavigation } from "@/hooks/use-navigation";
import { Button } from "@/components/ui/button"; // Replaced LoadingButton with Button
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { Building2, Eye, EyeOff, Info } from "lucide-react"; // Removed unused icons (Users, Shield)

const FloatingLabelInput = ({
  label,
  type = "text",
  value,
  onChange,
  required = false,
  ...props
}: any) => (
  <div className="relative group">
    <Input
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      className="peer h-14 pt-6 pb-2 px-4 bg-gray-50/50 border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all duration-300"
      placeholder=" "
      {...props}
    />
    <label
      className={`absolute left-4 transition-all duration-100 pointer-events-none ${
        value
          ? "top-2 text-xs text-rose-600 font-medium"
          : "top-4 text-base text-gray-400"
      } peer-focus:top-2 peer-focus:text-xs peer-focus:text-rose-600 peer-focus:font-medium`}
    >
      {label}
    </label>
  </div>
);

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const { navigateToRole } = useNavigation();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  
  // Get redirect info from location state
  const redirectMessage = location.state?.message;
  const redirectFrom = location.state?.from;
  const [showPassword, setShowPassword] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    role: (searchParams.get("role") as "agent" | "client") || "client",
  });
  const [agreeToTerms, setAgreeToTerms] = useState(false); // Fixed variable name (removed space)

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigateToRole(user.role);
    }
  }, [user, navigateToRole]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const loggedInUser = await loginMutation.mutateAsync(loginData);
      // Redirect to original page if available, otherwise to role dashboard
      if (redirectFrom) {
        window.location.href = redirectFrom;
      } else {
        navigateToRole(loggedInUser.role);
      }
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerMutation.mutateAsync(registerData);
      // Redirect to original page if available, otherwise to role dashboard
      if (redirectFrom) {
        window.location.href = redirectFrom;
      } else {
        navigateToRole(registerData.role);
      }
    } catch (error) {
      // Error handled by mutation
    }
  };



  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background with blur effect */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80')",
        }}
      />
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <h1 className="text-4xl font-bold text-white mb-2">Go Show</h1>
            </Link>
            <p className="text-white">
              {searchParams.get("role") === "agent"
                ? "Join as an agent to list your properties"
                : "Access your real estate dashboard"}
            </p>
          </div>

          {/* Redirect Message */}
          {redirectMessage && (
            <div className="bg-blue-50/90 backdrop-blur-md border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-blue-800 text-sm">{redirectMessage}</p>
            </div>
          )}

          {/* Auth Card */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
            {/* Toggle buttons */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-8">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
                  isLogin
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
                  !isLogin
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Login Form */}
            {isLogin ? (
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-4">
                  <FloatingLabelInput
                    label="Email Address"
                    type="email"
                    value={loginData.email}
                    onChange={(e: any) =>
                      setLoginData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    required
                    data-testid="input-login-email"
                  />

                  <div className="relative">
                    <FloatingLabelInput
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      value={loginData.password}
                      onChange={(e: any) =>
                        setLoginData((prev) => ({ ...prev, password: e.target.value }))
                      }
                      required
                      data-testid="input-login-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="w-full h-14 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                  data-testid="button-login"
                >
                  {loginMutation.isPending ? "Signing In..." : "Sign In"}
                </Button>
              </form>
            ) : (
              /* Register Form */
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="space-y-4">
                  <FloatingLabelInput
                    label="Full Name"
                    value={registerData.name}
                    onChange={(e: any) =>
                      setRegisterData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                    data-testid="input-register-name"
                  />

                  <FloatingLabelInput
                    label="Email Address"
                    type="email"
                    value={registerData.email}
                    onChange={(e: any) =>
                      setRegisterData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    required
                    data-testid="input-register-email"
                  />

                  <div className="relative">
                    <FloatingLabelInput
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      value={registerData.password}
                      onChange={(e: any) =>
                        setRegisterData((prev) => ({ ...prev, password: e.target.value }))
                      }
                      required
                      data-testid="input-register-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  <div className="relative">
                    <Select
                      value={registerData.role}
                      onValueChange={(value: "agent" | "client") =>
                        setRegisterData((prev) => ({ ...prev, role: value }))
                      }
                    >
                      <SelectTrigger
                        className="h-14 bg-gray-50/50 border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all duration-300"
                        data-testid="select-register-role"
                      >
                        <SelectValue placeholder="I am a..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="client">Property Buyer/Renter</SelectItem>
                        <SelectItem value="agent">Real Estate Agent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Terms Agreement */}
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="terms"
                    checked={agreeToTerms}
                    onCheckedChange={(checked) => setAgreeToTerms(checked === true)}
                    className="mt-1"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed">
                    I agree to the{" "}
                    <Link to="/terms" className="text-rose-600 hover:text-rose-700 underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="text-rose-600 hover:text-rose-700 underline">
                      Privacy Policy
                    </Link>
                  </label>
                </div>

                <Button
                  type="submit"
                  disabled={!agreeToTerms || registerMutation.isPending}
                  className="w-full h-14 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  data-testid="button-register"
                >
                  {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            )}
          </div>

          {/* Footer */}
          <div className="text-center mt-6">
            <p className="text-white text-sm">
              Secure authentication powered by industry-standard encryption
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}