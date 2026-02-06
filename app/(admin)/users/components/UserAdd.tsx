"use client";

import { useState, useEffect } from 'react';
import { UserRole } from '@/context/auth-context';
import { toast } from 'sonner';
import { roleService, Role } from '@/lib/services/role.service';
import { getRoleLabel } from '@/lib/utils/role-mapper';
import { Eye, EyeOff, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/lib/ui/tooltip';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { userAddSchema } from '@/lib/validation/user.schema';

interface UserAddProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (formData: any) => Promise<void>;
}

export default function UserAdd({ isOpen, onClose, onSave }: UserAddProps) {
    const [roles, setRoles] = useState<Role[]>([]);
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
        setValue,
        watch,
    } = useForm({
        resolver: zodResolver(userAddSchema),
        defaultValues: {
            fullName: "",
            email: "",
            password: "",
            phno: "",
            role: "",
            status: "ACTIVE" as const,
        },
    });

    useEffect(() => {
        if (isOpen) {
            fetchRoles();
            reset({
                fullName: "",
                email: "",
                password: "",
                phno: "",
                role: "",
                status: "ACTIVE",
            });
        }
    }, [isOpen, reset]);

    const fetchRoles = async () => {
        try {
            const fetchedRoles = await roleService.getRoles();
            setRoles(fetchedRoles);
            if (fetchedRoles.length > 0) {
                const currentRole = watch("role");
                if (!currentRole) {
                    setValue("role", fetchedRoles[0].id);
                }
            }
        } catch (error) {
            console.error('Failed to fetch roles:', error);
            toast.error('Failed to load roles');
        }
    };

    if (!isOpen) return null;

    const onSubmit = async (data: any) => {
        await onSave(data);
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                    Add New User
                </h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Full Name *</label>
                        <input
                            type="text"
                            {...register("fullName")}
                            autoComplete="off"
                            autoFocus
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${errors.fullName
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                        />
                        {errors.fullName?.message && <p className="text-red-600 text-xs mt-1">{errors.fullName.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Email *</label>
                        <input
                            type="email"
                            {...register("email")}
                            autoComplete="off"
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${errors.email
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                        />
                        {errors.email?.message && <p className="text-red-600 text-xs mt-1">{errors.email.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Phone Number *</label>
                        <input
                            type="tel"
                            {...register("phno")}
                            autoComplete="off"
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${errors.phno
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                            placeholder="00441234567890"
                        />
                        {errors.phno?.message && <p className="text-red-600 text-xs mt-1">{errors.phno.message as string}</p>}
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <label className="block text-sm font-semibold text-gray-700">Password *</label>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Info className="w-4 h-4 text-gray-400 hover:text-blue-500 cursor-help transition-colors" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <div className="space-y-1 text-xs">
                                            <p className="font-semibold">Password Requirements:</p>
                                            <ul className="list-disc pl-3 space-y-0.5">
                                                <li>At least 8 characters</li>
                                                <li>One uppercase letter</li>
                                                <li>One lowercase letter</li>
                                                <li>One number</li>
                                                <li>One special character (@$!%*?&)</li>
                                            </ul>
                                        </div>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                {...register("password")}
                                autoComplete="new-password"
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all pr-12 text-gray-700 ${errors.password
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                    }`}
                                placeholder="Ex: Pass@12#"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        {errors.password?.message && <p className="text-red-600 text-xs mt-1">{errors.password.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Role *</label>
                        <select
                            {...register("role")}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${errors.role
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                        >
                            <option value="">Select a role</option>
                            {roles.map((role) => (
                                <option key={role.id} value={role.id}>
                                    {getRoleLabel(role.name)}
                                </option>
                            ))}
                        </select>
                        {errors.role?.message && <p className="text-red-600 text-xs mt-1">{errors.role.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Status</label>
                        <input
                            type="text"
                            value="Active"
                            readOnly
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-600 focus:outline-none"
                        />
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                        >
                            Save
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold text-gray-700"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
