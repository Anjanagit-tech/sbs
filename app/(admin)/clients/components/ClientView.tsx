"use client";

import { Client } from './types';
import { formatDate } from '@/lib/utils/date-utils';

interface ClientViewProps {
    isOpen: boolean;
    onClose: () => void;
    client: Client | null;
}

const getTypeBadge = (type: 'Individual' | 'Company') => {
    const styles = type === 'Company'
        ? 'bg-blue-100 text-blue-800 border border-blue-200'
        : 'bg-purple-100 text-purple-800 border border-purple-200';
    return (
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${styles}`}>
            {type}
        </span>
    );
};

const getStatusBadge = (status: 'Active' | 'Inactive') => {
    const styles = status === 'Active'
        ? 'bg-green-50 text-green-700 border-green-300'
        : 'bg-red-50 text-red-700 border-red-300';
    return (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border-2 ${styles}`}>
            {status}
        </span>
    );
};

export default function ClientView({ isOpen, onClose, client }: ClientViewProps) {
    if (!isOpen || !client) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
                    Client Details
                </h2>
                <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Client Name</p>
                        <p className="text-base font-semibold text-gray-900">{client.name}</p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Type</p>
                        <div>{getTypeBadge(client.type)}</div>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Address</p>
                        <p className="text-base text-gray-900">{client.address}</p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Contact Person</p>
                        <p className="text-base text-gray-900">{client.contactPerson}</p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Mobile</p>
                        <p className="text-base text-gray-900">{client.mobile}</p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Email</p>
                        <p className="text-base text-gray-900">{client.email}</p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                        <p className="text-xs text-gray-500 mb-1">Status</p>
                        <div>{getStatusBadge(client.status)}</div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 mb-1">Created Date</p>
                        <p className="text-base text-gray-900">{formatDate(client.createdDate)}</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-semibold"
                >
                    Close
                </button>
            </div>
        </div>
    );
}
