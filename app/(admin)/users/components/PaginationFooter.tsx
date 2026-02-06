"use client";

interface PaginationFooterProps {
    currentPage: number;
    itemsPerPage: number;
    totalUsers: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange: (limit: number) => void;
}

export default function PaginationFooter({
    currentPage,
    itemsPerPage,
    totalUsers,
    onPageChange,
    onItemsPerPageChange
}: PaginationFooterProps) {
    const totalPages = Math.ceil(totalUsers / itemsPerPage);

    return (
        <div className="border-t-2 border-gray-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50">
            <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Rows per page:</span>
                <select
                    value={itemsPerPage}
                    onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                    className="px-3 py-1 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 custom-input-style"
                >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                </select>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                    Showing {totalUsers === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalUsers)} of {totalUsers} users
                </span>
            </div>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold custom-input-style"
                >
                    Previous
                </button>
                <span className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold">
                    {currentPage}
                </span>
                <button
                    onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages || totalUsers === 0}
                    className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold custom-input-style"
                >
                    Next
                </button>
            </div>
        </div>
    );
}
