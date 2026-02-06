"use client";

import { Download, Trash2 } from 'lucide-react';

interface SelectionActionsBarProps {
    selectedCount: number;
    onExportSelected: () => void;
    onBulkDelete: () => void;
}

export default function SelectionActionsBar({
    selectedCount,
    onExportSelected,
    onBulkDelete
}: SelectionActionsBarProps) {
    if (selectedCount === 0) return null;

    return (
        <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-4 flex items-center justify-between">
            <span className="text-green-900 font-semibold">{selectedCount} client(s) selected</span>
            <div className="flex gap-2">
                <button
                    onClick={onExportSelected}
                    className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-green-300 text-green-700 rounded-xl hover:bg-green-50 transition-all font-semibold"
                >
                    <Download className="w-4 h-4" />
                    Export Selected
                </button>
                <button
                    onClick={onBulkDelete}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all font-semibold"
                >
                    <Trash2 className="w-4 h-4" />
                    Delete Selected
                </button>
            </div>
        </div>
    );
}
