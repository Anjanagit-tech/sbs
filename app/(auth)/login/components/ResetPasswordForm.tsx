"use client";

import { useState } from "react";
import { Lock, Eye, EyeOff, KeyRound, ArrowLeft } from "lucide-react";
import { authService } from "@/lib/services/auth.service";

interface ResetPasswordFormProps {
    email: string;
    onBack: () => void;
    onSuccess: () => void;
}

export function ResetPasswordForm({ email, onBack, onSuccess }: ResetPasswordFormProps) {
    const [otp, setOtp] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [error, setError] = useState("");
    const [resendMessage, setResendMessage] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (otp.length < 4) {
            setError("Please enter a valid OTP");
            return;
        }

        setIsLoading(true);
        setError("");
        setResendMessage("");

        try {
            await authService.resetPassword({
                Email: email,
                OTP: otp,
                NewPassword: password
            });
            onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to reset password");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setIsResending(true);
        setError("");
        setResendMessage("");

        try {
            await authService.resendOtp(email);
            setResendMessage("Verification code resent to your email!");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to resend code");
        } finally {
            setIsResending(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-left">
            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Verify OTP</h2>
            <p className="text-gray-600 text-sm text-center mb-6">
                We've sent a 6-digit verification code to <span className="font-semibold">{email}</span>
            </p>

            {error && (
                <div className="bg-red-50 border-2 border-red-500 rounded-lg p-3 mb-6">
                    <p className="text-red-700 text-sm font-medium">{error}</p>
                </div>
            )}

            {resendMessage && (
                <div className="bg-green-50 border-2 border-green-500 rounded-lg p-3 mb-6">
                    <p className="text-green-700 text-sm font-medium">{resendMessage}</p>
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verification Code
                </label>
                <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="Enter 6-digit code"
                        required
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors tracking-widest font-mono"
                    />
                </div>
                <div className="mt-2 text-right">
                    <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={isResending}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:text-gray-400"
                    >
                        {isResending ? "Resending..." : "Resend Code"}
                    </button>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password
                </label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password"
                        required
                        className="w-full pl-10 pr-12 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password
                </label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        required
                        className="w-full pl-10 pr-12 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold shadow-md"
            >
                {isLoading ? "Resetting..." : "Reset Password"}
            </button>

            <button
                type="button"
                onClick={onBack}
                className="w-full flex items-center justify-center text-gray-600 hover:text-gray-800 font-medium transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
            </button>
        </form>
    );
}
