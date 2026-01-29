"use client";

import { Download, Trash2 } from 'lucide-react';

interface SelectionActionsBarProps {
    selectedCount: number;
    onExportSelected: () => void;
    onDeleteSelected: () => void;
}

export default function SelectionActionsBar({
    selectedCount,
    onExportSelected,
    onDeleteSelected
}: SelectionActionsBarProps) {
    if (selectedCount === 0) return null;

    return (
        <div className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-4 flex items-center justify-between">
            <span className="text-blue-900 font-semibold">{selectedCount} user(s) selected</span>
            <div className="flex gap-2">
                <button
                    onClick={onExportSelected}
                    className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-blue-300 text-blue-700 rounded-xl hover:bg-blue-50 transition-all font-semibold"
                >
                    <Download className="w-4 h-4" />
                    Export Selected
                </button>
                <button
                    onClick={onDeleteSelected}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all font-semibold"
                >
                    <Trash2 className="w-4 h-4" />
                    Delete Selected
                </button>
            </div>
        </div>
    );
}
