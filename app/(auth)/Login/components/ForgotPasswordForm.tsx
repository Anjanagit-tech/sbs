"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { authService } from "@/lib/services/auth.service";

interface ForgotPasswordFormProps {
    onBack: () => void;
}

export function ForgotPasswordForm({ onBack }: ForgotPasswordFormProps) {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            await authService.forgotPassword(email);
            setSuccess(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to send reset link");
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="text-center">
                <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 mb-6">
                    <p className="text-green-700">
                        Password reset link has been sent to your email!
                    </p>
                </div>
                <button
                    onClick={onBack}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                >
                    Back to Login
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 text-left">
            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Reset Password</h2>
            <p className="text-gray-600 text-sm text-center mb-6">
                Enter your email address and we'll send you a reset link
            </p>

            {error && (
                <div className="bg-red-50 border-2 border-red-500 rounded-lg p-3 mb-6">
                    <p className="text-red-700 text-sm font-medium">{error}</p>
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold shadow-md"
            >
                {isLoading ? "Sending..." : "Send Reset Link"}
            </button>

            <button
                type="button"
                onClick={onBack}
                className="w-full text-blue-600 hover:text-blue-700 font-medium"
            >
                Back to Login
            </button>
        </form>
    );
}
