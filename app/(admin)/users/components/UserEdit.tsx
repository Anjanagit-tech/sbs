"use client";

import { useState, useEffect } from 'react';
import { UserRole } from '@/context/auth-context';
import { toast } from 'sonner';
import { User } from './UserTable';
import { roleService, Role } from '@/lib/services/role.service';
import { getRoleLabel } from '@/lib/utils/role-mapper';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { userEditSchema } from '@/lib/validation/user.schema';

interface UserEditProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (formData: any) => Promise<void>;
    user: User | null;
}

export default function UserEdit({ isOpen, onClose, onSave, user }: UserEditProps) {
    const [roles, setRoles] = useState<Role[]>([]);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
        setValue,
    } = useForm({
        resolver: zodResolver(userEditSchema),
        defaultValues: {
            fullName: "",
            email: "",
            phno: "",
            role: "",
            status: "ACTIVE" as "ACTIVE" | "INACTIVE" | "PENDING",
        },
    });

    useEffect(() => {
        if (isOpen) {
            fetchRoles();
        }
    }, [isOpen]);

    const fetchRoles = async () => {
        try {
            const fetchedRoles = await roleService.getRoles();
            setRoles(fetchedRoles);
        } catch (error) {
            console.error('Failed to fetch roles:', error);
            toast.error('Failed to load roles');
        }
    };

    useEffect(() => {
        if (user && roles.length > 0) {
            const matchingRole = roles.find(r => r.name === user.role);

            reset({
                fullName: user.fullName,
                email: user.email,
                phno: user.phno || '',
                role: matchingRole ? matchingRole.id : '',
                status: user.status as "ACTIVE" | "INACTIVE" | "PENDING",
            });
        }
    }, [user, roles, reset]);

    if (!isOpen || !user) return null;

    const onSubmit = async (data: any) => {
        await onSave({ ...data, id: user.id });
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                    Edit User
                </h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Full Name *</label>
                        <input
                            type="text"
                            {...register("fullName")}
                            autoComplete="off"
                            autoFocus
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${errors.fullName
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
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all bg-gray-100 text-gray-500 cursor-not-allowed ${errors.email
                                ? 'border-red-500'
                                : 'border-gray-200'
                                }`}
                            disabled
                        />
                        {errors.email?.message && <p className="text-red-600 text-xs mt-1">{errors.email.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Phone Number *</label>
                        <input
                            type="tel"
                            {...register("phno")}
                            autoComplete="off"
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${errors.phno
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                            placeholder="00441234567890"
                        />
                        {errors.phno?.message && <p className="text-red-600 text-xs mt-1">{errors.phno.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Role *</label>
                        <select
                            {...register("role")}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${errors.role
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
                        <select
                            {...register("status")}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                        >
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="PENDING">Pending</option>
                        </select>
                        {errors.status?.message && <p className="text-red-600 text-xs mt-1">{errors.status.message as string}</p>}
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                        >
                            Update User
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
