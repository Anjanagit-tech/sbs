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
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-end lg:items-center">
                <div className="flex-1 relative w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search by name, number, client..."
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-gray-900"
                    />
                </div>

                <div className="w-full lg:w-48">
                    <select
                        value={filterStatus}
                        onChange={(e) => onFilterStatusChange(e.target.value)}
                        className="w-full px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium appearance-none bg-white text-gray-900"
                    >
                        <option value="all">All Status</option>
                        <option value="Live">Live</option>
                        <option value="Closed">Closed</option>
                    </select>
                </div>

                <div className="w-full lg:w-48">
                    <select
                        value={filterDrawings}
                        onChange={(e) => onFilterDrawingsChange(e.target.value)}
                        className="w-full px-6 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-medium appearance-none bg-white text-gray-900"
                    >
                        <option value="all">All Drawings</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                    </select>
                </div>
            </div>
        </div>
    );
};
