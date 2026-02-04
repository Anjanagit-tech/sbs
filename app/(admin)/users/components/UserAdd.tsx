"use client";

import { useState, useEffect } from 'react';
import { UserRole } from '@/context/auth-context';
import { toast } from 'sonner';
import { roleService, Role } from '@/lib/services/role.service';
import { getRoleLabel } from '@/lib/utils/role-mapper';
import { Eye, EyeOff, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/lib/ui/tooltip';

interface UserAddProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (formData: any) => Promise<void>;
}

export default function UserAdd({ isOpen, onClose, onSave }: UserAddProps) {
    const [roles, setRoles] = useState<Role[]>([]);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        phno: '',
        role: '', // Will store Role ID
        status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' | 'PENDING',
    });

    const [formErrors, setFormErrors] = useState({
        fullName: '',
        email: '',
        password: '',
        role: '',
    });

    useEffect(() => {
        if (isOpen) {
            // Reset form data when opening
            setFormData({
                fullName: '',
                email: '',
                password: '',
                phno: '',
                role: roles.length > 0 ? roles[0].id : '',
                status: 'ACTIVE',
            });
            setFormErrors({
                fullName: '',
                email: '',
                password: '',
                role: '',
            });
            fetchRoles();
        }
    }, [isOpen]);

    const fetchRoles = async () => {
        try {
            const fetchedRoles = await roleService.getRoles();
            console.log('Fetched Roles:', fetchedRoles);

            setRoles(fetchedRoles);
            // Set default role if available and not set
            if (fetchedRoles.length > 0 && !formData.role) {
                setFormData(prev => ({ ...prev, role: fetchedRoles[0].id }));
            }
        } catch (error) {
            console.error('Failed to fetch roles:', error);
            toast.error('Failed to load roles');
        }
    };

    if (!isOpen) return null;

    const validateForm = () => {
        const errors = { fullName: '', email: '', password: '', role: '', phno: '' };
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

        if (!formData.password) {
            errors.password = 'Password is required';
            isValid = false;
        } else if (formData.password.length < 8) {
            errors.password = 'Password must be at least 8 characters';
            isValid = false;
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(formData.password)) {
            errors.password = 'Password must include uppercase, lowercase, number, and special char';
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
        await onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                    Add New User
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
                            autoComplete="off"
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${formErrors.email
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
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
                                value={formData.password}
                                onChange={(e) => {
                                    setFormData({ ...formData, password: e.target.value });
                                    setFormErrors({ ...formErrors, password: '' });
                                }}
                                autoComplete="new-password"
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all pr-12 ${formErrors.password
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
                        {formErrors.password && <p className="text-red-600 text-xs mt-1">{formErrors.password}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Role *</label>
                        <select
                            value={formData.role}
                            onChange={(e) => {
                                setFormData({ ...formData, role: e.target.value });
                                setFormErrors({ ...formErrors, role: '' });
                            }}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all ${formErrors.role
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                                }`}
                        >
                            <option value="">Select a role</option>
                            {roles.map((role) => (
                                <option key={role.id} value={role.id}>
                                    {getRoleLabel(role.name)}
                                </option>
                            ))}_NEWLINE_MARKER_
                        </select>
                        {formErrors.role && <p className="text-red-600 text-xs mt-1">{formErrors.role}</p>}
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
                            onClick={handleSave}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                        >
                            Save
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
