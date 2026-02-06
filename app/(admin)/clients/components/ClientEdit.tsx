"use client";

import { useState } from 'react';
import { Client } from './types';
import { toast } from 'sonner';

interface ClientEditProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (formData: Omit<Client, 'id' | 'createdDate'>) => Promise<void>;
    client?: Client | null;
}

export default function ClientEdit({ isOpen, onClose, onSave, client }: ClientEditProps) {
    const [formData, setFormData] = useState({
        name: client?.name || '',
        type: (client?.type || 'Company') as 'Individual' | 'Company',
        address: client?.address || '',
        contactPerson: client?.contactPerson || '',
        mobile: client?.mobile || '',
        email: client?.email || '',
        status: (client?.status || 'Active') as 'Active' | 'Inactive',
    });

    const [formErrors, setFormErrors] = useState({
        name: '',
        address: '',
        contactPerson: '',
        mobile: '',
        email: '',
    });

    if (!isOpen) return null;

    const validateForm = () => {
        const errors = {
            name: '',
            address: '',
            contactPerson: '',
            mobile: '',
            email: '',
        };
        let isValid = true;

        if (!formData.name.trim()) {
            errors.name = 'Client name is required';
            isValid = false;
        }

        if (!formData.address.trim()) {
            errors.address = 'Address is required';
            isValid = false;
        }

        if (!formData.contactPerson.trim()) {
            errors.contactPerson = 'Contact person is required';
            isValid = false;
        }

        if (!formData.mobile.trim()) {
            errors.mobile = 'Mobile number is required';
            isValid = false;
        } else if (!/^\+?[\d\s-]{10,}$/.test(formData.mobile)) {
            errors.mobile = 'Invalid mobile number format';
            isValid = false;
        }

        if (!formData.email.trim()) {
            errors.email = 'Email is required';
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Invalid email format';
            isValid = false;
        }

        setFormErrors(errors);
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
        <div className="fixed inset-0 bg-white/30 backdrop-blur-xl flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl transform transition-all max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
                    {client ? 'Edit Client' : 'Add New Client'}
                </h2>
                <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Client Name *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => {
                                    setFormData({ ...formData, name: e.target.value });
                                    setFormErrors({ ...formErrors, name: '' });
                                }}
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.name
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                    : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                    }`}
                            />
                            {formErrors.name && <p className="text-red-600 text-xs mt-1">{formErrors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Client Type *</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'Individual' | 'Company' })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all text-gray-700"
                            >
                                <option value="Company">Company</option>
                                <option value="Individual">Individual</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700">Address *</label>
                        <textarea
                            value={formData.address}
                            onChange={(e) => {
                                setFormData({ ...formData, address: e.target.value });
                                setFormErrors({ ...formErrors, address: '' });
                            }}
                            rows={2}
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.address
                                ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                }`}
                        />
                        {formErrors.address && <p className="text-red-600 text-xs mt-1">{formErrors.address}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Contact Person *</label>
                            <input
                                type="text"
                                value={formData.contactPerson}
                                onChange={(e) => {
                                    setFormData({ ...formData, contactPerson: e.target.value });
                                    setFormErrors({ ...formErrors, contactPerson: '' });
                                }}
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.contactPerson
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                    : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                    }`}
                            />
                            {formErrors.contactPerson && <p className="text-red-600 text-xs mt-1">{formErrors.contactPerson}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Mobile *</label>
                            <input
                                type="tel"
                                value={formData.mobile}
                                onChange={(e) => {
                                    setFormData({ ...formData, mobile: e.target.value });
                                    setFormErrors({ ...formErrors, mobile: '' });
                                }}
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.mobile
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                    : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                    }`}
                            />
                            {formErrors.mobile && <p className="text-red-600 text-xs mt-1">{formErrors.mobile}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Email *</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => {
                                    setFormData({ ...formData, email: e.target.value });
                                    setFormErrors({ ...formErrors, email: '' });
                                }}
                                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-4 transition-all text-gray-700 ${formErrors.email
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                    : 'border-gray-200 focus:border-green-500 focus:ring-green-100'
                                    }`}
                            />
                            {formErrors.email && <p className="text-red-600 text-xs mt-1">{formErrors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all text-gray-700"
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            onClick={handleSave}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                        >
                            {client ? 'Update Client' : 'Create Client'}
                        </button>
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-semibold text-gray-700"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
