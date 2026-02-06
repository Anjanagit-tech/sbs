"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { setLoading, setError } from "@/lib/store/features/auth/authSlice";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validation/login.schema";

export function LoginForm() {
    const { login } = useAuth();
    const { isLoading, error } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (data: any) => {
        dispatch(setError(null));
        dispatch(setLoading(true));

        try {
            const result = await login(data.email, data.password);

            if (result.success) {
                router.push("/");
            } else {
                dispatch(setError(result.error || "Login failed"));
            }
        } catch (err) {
            dispatch(setError(err instanceof Error ? err.message : "Login failed"));
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left" noValidate autoComplete="off">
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
                    <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${errors.email ? 'text-red-400' : 'text-gray-400'}`} />
                    <input
                        type="email"
                        {...register("email")}
                        autoComplete="off"
                        autoFocus
                        placeholder="Enter your email"
                        className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none transition-colors text-gray-700 ${errors.email
                            ? 'border-red-300 focus:border-red-500'
                            : 'border-gray-300 focus:border-blue-500'
                            }`}
                    />
                </div>
                {errors.email?.message && (
                    <p className="mt-1 text-xs text-red-600 font-medium">{errors.email.message as string}</p>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                </label>
                <div className="relative">
                    <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${errors.password ? 'text-red-400' : 'text-gray-400'}`} />
                    <input
                        type={showPassword ? "text" : "password"}
                        {...register("password")}
                        autoComplete="new-password"
                        placeholder="Enter your password"
                        className={`w-full pl-10 pr-12 py-3 border-2 rounded-lg focus:outline-none transition-colors text-gray-700 ${errors.password
                            ? 'border-red-300 focus:border-red-500'
                            : 'border-gray-300 focus:border-blue-500'
                            }`}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                {errors.password?.message && (
                    <p className="mt-1 text-xs text-red-600 font-medium">{errors.password.message as string}</p>
                )}
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold shadow-md"
            >
                {isLoading ? "Signing in..." : "Sign In"}
            </button>
        </form>
    );
}
