"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { LoginForm } from "./components/LoginForm";
import { ForgotPasswordForm } from "./components/ForgotPasswordForm";
import { ResetPasswordForm } from "./components/ResetPasswordForm";

export default function Page() {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();
    const [view, setView] = useState<"login" | "forgot-password" | "verify-otp">("login");
    const [resetEmail, setResetEmail] = useState("");
    const [resetSuccess, setResetSuccess] = useState(false);

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.replace("/");
        }
    }, [isAuthenticated, isLoading, router]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (isAuthenticated) return null;

    return (
        <>
            {view === "login" ? (
                <>
                    <h1 className="text-3xl mb-2 font-bold text-gray-900">
                        Welcome Back
                    </h1>
                    <p className="text-gray-600 text-base mb-8">
                        Sign in to access your account
                    </p>
                    <LoginForm />
                    <div className="text-right mt-4">
                        <button
                            onClick={() => setView("forgot-password")}
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                            Forgot Password?
                        </button>
                    </div>
                </>
            ) : view === "forgot-password" ? (
                <ForgotPasswordForm
                    onBack={() => setView("login")}
                    onSuccess={(email) => {
                        setResetEmail(email);
                        setView("verify-otp");
                    }}
                />
            ) : (
                <>
                    {resetSuccess ? (
                        <div className="text-center">
                            <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 mb-6">
                                <p className="text-green-700 font-medium">
                                    Password reset successful! You can now log in with your new password.
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setResetSuccess(false);
                                    setView("login");
                                }}
                                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                            >
                                Back to Login
                            </button>
                        </div>
                    ) : (
                        <ResetPasswordForm
                            email={resetEmail}
                            onBack={() => setView("forgot-password")}
                            onSuccess={() => setResetSuccess(true)}
                        />
                    )}
                </>
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-center text-gray-500">
                    🔒 Secured with JWT Authentication & Redux Toolkit
                </p>
            </div>
        </>
    );
}
