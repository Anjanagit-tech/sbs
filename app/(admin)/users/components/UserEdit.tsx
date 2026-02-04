"use client";

import { useState, useEffect } from 'react';
import { UserRole } from '@/context/auth-context';
import { toast } from 'sonner';
import { User } from './UserTable';
import { roleService, Role } from '@/lib/services/role.service';
import { getRoleLabel } from '@/lib/utils/role-mapper';

interface UserEditProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (formData: any) => Promise<void>;
    user: User | null;
}

export default function UserEdit({ isOpen, onClose, onSave, user }: UserEditProps) {
    const [roles, setRoles] = useState<Role[]>([]);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phno: '',
        role: '',
        status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' | 'PENDING',
    });

    const [formErrors, setFormErrors] = useState({
        fullName: '',
        email: '',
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
            // Find role ID based on role name if possible, or use existing ID logic
            const matchingRole = roles.find(r => r.name === user.role);

            setFormData({
                fullName: user.fullName,
                email: user.email,
                phno: user.phno || '',
                role: matchingRole ? matchingRole.id : '', // Map name to ID
                status: user.status,
            });
        }
    }, [user, roles]);

    if (!isOpen || !user) return null;

    const validateForm = () => {
        const errors = { fullName: '', email: '', role: '', phno: '' };
        let isValid = true;

        if (!formData.fullName.trim()) {
            errors.fullName = 'Name is required';
            isValid = false;
        } else if (formData.fullName.trim().length < 2) {
            errors.fullName = 'Name must be at least 2 characters';
            isValid = false;
        }

        if (!formData.email.trim()) {
            errors.email = 'Email is required';
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Invalid email format';
            isValid = false;
        }

        if (formData.phno && !/^[\d\s+()-]+$/.test(formData.phno)) {
            errors.phno = 'Invalid phone number format';
            isValid = false;
        }

        if (!formData.role) {
            errors.role = 'Role is required';
            isValid = false;
        }

        setFormErrors(errors as any);
        return isValid;
    };

    const handleSave = async () => {
        if (!validateForm()) {
            toast.error('Please fix the form errors');
            return;
        }
        await onSave({ ...formData, id: user.id });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                    Edit User
                </h2>
                <div className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Full Name *</label>
                        <input
                            type="text"
                            value={formData.fullName}
                            onChange={(e) => {
                                setFormData({ ...formData, fullName: e.target.value });
                                setFormErrors({ ...formErrors, fullName: '' });
                            }}
                            autoComplete="off"
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${formErrors.fullName
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                        />
                        {formErrors.fullName && <p className="text-red-600 text-xs mt-1">{formErrors.fullName}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Email *</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => {
                                setFormData({ ...formData, email: e.target.value });
                                setFormErrors({ ...formErrors, email: '' });
                            }}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all bg-gray-100 text-gray-500 cursor-not-allowed ${formErrors.email
                                ? 'border-red-500'
                                : 'border-gray-200'
                                }`}
                            disabled
                        />
                        {formErrors.email && <p className="text-red-600 text-xs mt-1">{formErrors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Phone Number</label>
                        <input
                            type="tel"
                            value={formData.phno}
                            onChange={(e) => {
                                setFormData({ ...formData, phno: e.target.value });
                                if (formErrors.hasOwnProperty('phno')) {
                                    setFormErrors({ ...formErrors, phno: '' } as any);
                                }
                            }}
                            autoComplete="off"
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${(formErrors as any).phno
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                            placeholder="00441234567890"
                        />
                        {(formErrors as any).phno && <p className="text-red-600 text-xs mt-1">{(formErrors as any).phno}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Role *</label>
                        <select
                            value={formData.role}
                            onChange={(e) => {
                                setFormData({ ...formData, role: e.target.value });
                                if (formErrors.hasOwnProperty('role')) {
                                    setFormErrors({ ...formErrors, role: '' } as any);
                                }
                            }}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${(formErrors as any).role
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
                        {(formErrors as any).role && <p className="text-red-600 text-xs mt-1">{(formErrors as any).role}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' | 'PENDING' })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                        >
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="PENDING">Pending</option>
                        </select>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button
                            onClick={handleSave}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                        >
                            Update User
                        </button>
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
