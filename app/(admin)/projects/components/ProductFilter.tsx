import React from 'react';
import { Search } from 'lucide-react';

interface ProductFilterProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    filterStatus: string;
    onFilterStatusChange: (value: string) => void;
    filterDrawings: string;
    onFilterDrawingsChange: (value: string) => void;
}

export const ProductFilter: React.FC<ProductFilterProps> = ({
    searchTerm,
    onSearchChange,
    filterStatus,
    onFilterStatusChange,
    filterDrawings,
    onFilterDrawingsChange,
}) => {
    return (
        <div className="space-y-4">
            {/* Search */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search projects by name, number, or client..."

                        className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                    />
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                <div className="flex items-center gap-4">
                    <div>
                        <label className="block text-sm mb-2 text-black">Status</label>
                        <select
                            value={filterStatus}
                            onChange={(e) => onFilterStatusChange(e.target.value)}

                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option value="all">All</option>
                            <option value="Live">Live</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Drawings Uploaded</label>
                        <select
                            value={filterDrawings}
                            onChange={(e) => onFilterDrawingsChange(e.target.value)}

                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option value="all">All</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
};
