"use client";

import { Client, SortField } from './types';
import { MapPin, Phone, Mail, User, Eye, Edit, Ban, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/utils/date-utils';

interface ClientTableProps {
    clients: Client[];
    selectedClients: string[];
    onToggleSelect: (id: string) => void;
    onView: (client: Client) => void;
    onEdit: (client: Client) => void;
    onToggleStatus: (id: string) => void;
    onDelete: (id: string) => void;
}

export default function ClientTable({
    clients,
    selectedClients,
    onToggleSelect,
    onView,
    onEdit,
    onToggleStatus,
    onDelete
}: ClientTableProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clients.map((client) => (
                <div key={client.id} className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative">
                    {/* Selection Checkbox */}
                    <div className="absolute top-4 left-4">
                        <input
                            type="checkbox"
                            checked={selectedClients.includes(client.id)}
                            onChange={() => onToggleSelect(client.id)}
                            className="w-5 h-5 cursor-pointer"
                        />
                    </div>

                    <div className="flex items-start justify-between mb-4 pl-8">
                        <div>
                            <h3 className="font-bold text-lg text-gray-900">{client.name}</h3>
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-2 ${client.type === 'Company'
                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                : 'bg-purple-100 text-purple-800 border border-purple-200'
                                }`}>
                                {client.type}
                            </span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border-2 ${client.status === 'Active'
                            ? 'bg-green-50 text-green-700 border-green-300'
                            : 'bg-red-50 text-red-700 border-red-300'
                            }`}>
                            {client.status}
                        </span>
                    </div>

                    <div className="space-y-2 text-sm mb-6 bg-gray-50 rounded-xl p-4">
                        <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                            <p className="text-gray-700">{client.address}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <p className="text-gray-700">{client.contactPerson}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <p className="text-gray-700">{client.mobile}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <p className="text-gray-700 break-all">{client.email}</p>
                        </div>
                        <p className="text-gray-400 text-xs pt-2 border-t border-gray-200">Created: {formatDate(client.createdDate)}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => onView(client)}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-all font-semibold border border-gray-200"
                        >
                            <Eye className="w-4 h-4" />
                            View
                        </button>
                        <button
                            onClick={() => onEdit(client)}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all font-semibold border border-blue-200"
                        >
                            <Edit className="w-4 h-4" />
                            Edit
                        </button>
                        <button
                            onClick={() => onToggleStatus(client.id)}
                            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-all font-semibold ${client.status === 'Active'
                                ? 'bg-orange-50 text-orange-600 hover:bg-orange-100 border border-orange-200'
                                : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                                }`}
                        >
                            <Ban className="w-4 h-4" />
                            {client.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                            onClick={() => onDelete(client.id)}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all font-semibold border border-red-200"
                        >
                            <Trash2 className="w-4 h-4" />
                            Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
