"use client";

import { useState } from "react";
import { LoginForm } from "./components/LoginForm";
import { ForgotPasswordForm } from "./components/ForgotPasswordForm";

export default function page() {
    const [view, setView] = useState<"login" | "forgot-password">("login");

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
            ) : (
                <ForgotPasswordForm onBack={() => setView("login")} />
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-center text-gray-500">
                    🔒 Secured with JWT Authentication & Redux Toolkit
                </p>
            </div>
        </>
    );
}
