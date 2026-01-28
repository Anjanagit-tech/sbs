"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

export function Login() {
    const { login, forgotPassword } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showForgotPassword, setShowForgotPassword] =
        useState(false);
    const [resetEmail, setResetEmail] = useState("");
    const [resetSuccess, setResetSuccess] = useState(false);

    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const result = await login(email, password);
            if (result.success) {
                router.push("/");
            } else {
                setError(result.error || "Login failed");
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const result = await forgotPassword(resetEmail);
            if (result.success) {
                setResetSuccess(true);
                // Reset form after 3 seconds
                setTimeout(() => {
                    setShowForgotPassword(false);
                    setResetSuccess(false);
                    setResetEmail("");
                }, 3000);
            } else {
                setError(result.error || "Failed to send reset link");
            }
        } catch (err) {
            setError("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    if (showForgotPassword) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl p-6 md:p-10 w-full max-w-md">
                    <div className="text-center mb-8">
                        <ImageWithFallback
                            src="/logo.png"
                            alt="SBS Logo"
                            className="h-auto w-48 mx-auto mb-6"
                        />
                        {/* <div className="h-16 md:h-20 w-16 md:w-20 mx-auto mb-6 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl">SBS</div> */}
                        <h1 className="text-2xl md:text-3xl mb-2 font-bold text-gray-900">
                            Reset Password
                        </h1>
                        <p className="text-gray-600 text-sm md:text-base">
                            Enter your email address and we'll send you a
                            reset link
                        </p>
                    </div>

                    {resetSuccess ? (
                        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 text-center">
                            <p className="text-green-700">
                                Password reset link has been sent to your email!
                            </p>
                        </div>
                    ) : (
                        <form
                            onSubmit={handlePasswordReset}
                            className="space-y-6"
                        >
                            <div>
                                <label className="block text-sm md:text-base mb-2 font-medium text-gray-700">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="email"
                                        value={resetEmail}
                                        onChange={(e) =>
                                            setResetEmail(e.target.value)
                                        }
                                        placeholder="Enter your email"
                                        required
                                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm md:text-base transition-colors"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed text-sm md:text-base font-semibold shadow-md hover:shadow-lg"
                            >
                                {isLoading ? "Sending..." : "Send Reset Link"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowForgotPassword(false)}
                                className="w-full text-blue-600 hover:text-blue-700 transition-colors text-sm md:text-base font-medium"
                            >
                                Back to Login
                            </button>
                        </form>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 md:p-10 w-full max-w-md">
                {/* Logo and Header */}
                <div className="text-center mb-8">
                    <ImageWithFallback
                        src="/logo.png"
                        alt="SBS Logo"
                        className="h-auto w-48 mx-auto mb-6"
                    />
                    {/* <div className="h-16 md:h-20 w-16 md:w-20 mx-auto mb-6 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl">SBS</div> */}
                    <h1 className="text-3xl mb-2 font-bold text-gray-900">
                        Welcome Back
                    </h1>
                    <p className="text-gray-600 text-base">
                        Sign in to access your account
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-2 border-red-500 rounded-lg p-3 mb-6">
                        <p className="text-red-700 text-sm md:text-base font-medium">
                            {error}
                        </p>
                    </div>
                )}

                {/* Demo Credentials */}
                {/* <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-xs md:text-sm mb-2 text-gray-900">
                        <strong>Demo Credentials:</strong>
                    </p>
                    <div className="space-y-1 text-xs text-gray-900">
                        <p>Admin: admin@sbs.com / Admin@123</p>
                        <p>Manager: manager@sbs.com / Manager@123</p>
                        <p>User: user@sbs.com / User@123</p>
                        <p>Read-only: readonly@sbs.com / ReadOnly@123</p>
                    </div>
                </div> */}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Email Field */}
                    <div>
                        <label className="block text-sm md:text-base mb-2 font-medium text-gray-700">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                                className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm md:text-base transition-colors"
                            />
                        </div>
                    </div>

                    {/* Password Field */}
                    <div>
                        <label className="block text-sm md:text-base mb-2 font-medium text-gray-700">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                                className="w-full pl-10 pr-12 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-sm md:text-base transition-colors"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                {showPassword ? (
                                    <EyeOff className="w-5 h-5" />
                                ) : (
                                    <Eye className="w-5 h-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Forgot Password Link */}
                    <div className="text-right">
                        <button
                            type="button"
                            onClick={() => setShowForgotPassword(true)}
                            className="text-blue-600 hover:text-blue-700 text-sm md:text-base font-medium transition-colors"
                        >
                            Forgot Password?
                        </button>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed text-sm md:text-base font-semibold shadow-md hover:shadow-lg"
                    >
                        {isLoading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-xs text-center text-gray-500 whitespace-nowrap">
                        🔒 Secured with JWT Authentication & Role-Based Access Control
                    </p>
                </div>
            </div>
        </div>
    );
}