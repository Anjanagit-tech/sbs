"use client";

import { User, getRoleBadge, getStatusBadge } from './UserTable';
import { formatDate } from '@/lib/utils/date-utils';

interface UserViewProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
}

export default function UserView({ isOpen, onClose, user }: UserViewProps) {
    if (!isOpen || !user) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                    User Details
                </h2>
                <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Full Name</p>
                        <p className="text-base font-semibold text-gray-900">{user.fullName}</p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Email</p>
                        <p className="text-base text-gray-900">{user.email}</p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Role</p>
                        <div>{getRoleBadge(user.role)}</div>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Status</p>
                        <div>{getStatusBadge(user.status)}</div>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Last Login</p>
                        <p className="text-base text-gray-900">{formatDate(user.lastLoginAt)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-1">Created Date</p>
                        <p className="text-base text-gray-900">{formatDate(user.createdDate)}</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                >
                    Close
                </button>
            </div>
        </div>
    );
}
