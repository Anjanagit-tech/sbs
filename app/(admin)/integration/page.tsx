"use client";

import { useState } from 'react';
import { toast } from 'sonner';

type IntegrationType = 'excel' | 'smartsheet';

interface FolderSelection {
    cadDrawings: boolean;
    rams: boolean;
    fabPhotos: boolean;
    delivery: boolean;
    installation: boolean;
    installSignOff: boolean;
    fabIssues: boolean;
    dayWork: boolean;
    snagItems: boolean;
}

export default function IntegrationSettings() {
    const [integrationType, setIntegrationType] = useState<IntegrationType>('smartsheet');
    const [excelFileLocation, setExcelFileLocation] = useState('');
    const [sheetName, setSheetName] = useState('');
    const [smartsheetLink, setSmartsheetLink] = useState('https://app.smartsheet.com/sheets/7MMmQhx79VxJxcC442rRmq');
    const [smartsheetApiKey, setSmartsheetApiKey] = useState('');
    const [oneDriveApiKey, setOneDriveApiKey] = useState('');
    const [rootFolderPath, setRootFolderPath] = useState('');

    const [columnMappings, setColumnMappings] = useState({
        column1: 'Column 1 – Project Name',
        column2: 'Column 2 – Status',
        column3: 'Column 3 – Location',
        column4: 'Column 4 – Client Name',
        column5: 'Column 5 – Client Email',
        column6: 'Column 6 – Client Phone',
        column7: 'Column 7 – Site Agent',
    });

    const [folders, setFolders] = useState<FolderSelection>({
        cadDrawings: false,
        rams: false,
        fabPhotos: false,
        delivery: false,
        installation: false,
        installSignOff: false,
        fabIssues: false,
        dayWork: false,
        snagItems: false,
    });

    const handleFolderToggle = (folder: keyof FolderSelection) => {
        setFolders(prev => ({ ...prev, [folder]: !prev[folder] }));
    };

    const handleStoreApiKey = () => {
        toast.success('API Key stored successfully!');
    };

    const handleValidateConnection = () => {
        toast.promise(
            new Promise((resolve) => {
                setTimeout(() => {
                    resolve(true);
                }, 2000);
            }),
            {
                loading: 'Validating connection...',
                success: 'Connection validated successfully!',
                error: 'Connection validation failed',
            }
        );
    };

    const handleSaveConfiguration = () => {
        toast.success('Configuration saved successfully!');
    };

    const handleCancel = () => {
        toast.info('Configuration cancelled');
    };

    return (
        <div className="bg-white rounded-lg border-2 border-gray-900 p-4 md:p-8">
            {/* Integration Type Selection */}
            <div className="mb-6">
                <h2 className="text-xl md:text-2xl mb-4 text-black">Integrate the application with</h2>
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            name="integration"
                            value="excel"
                            checked={integrationType === 'excel'}
                            onChange={() => setIntegrationType('excel')}
                            className="w-5 h-5"
                        />
                        <span className="text-base md:text-lg text-black">Excel</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            name="integration"
                            value="smartsheet"
                            checked={integrationType === 'smartsheet'}
                            onChange={() => setIntegrationType('smartsheet')}
                            className="w-5 h-5"
                        />
                        <span className="text-base md:text-lg text-black">Smartsheet</span>
                    </label>
                </div>
            </div>

            {/* Excel File Location */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 text-black">Excel File Location</label>
                <input
                    type="text"
                    value={excelFileLocation}
                    onChange={(e) => setExcelFileLocation(e.target.value)}
                    placeholder="Add hyperlink to Office 365 or server file location"
                    className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                />
            </div>

            {/* Sheet Name */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 text-black">Sheet Name</label>
                <input
                    type="text"
                    value={sheetName}
                    onChange={(e) => setSheetName(e.target.value)}
                    placeholder="Enter sheet name containing project details"
                    className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                />
            </div>

            {/* Smartsheet Link */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 text-black">Smartsheet Link</label>
                <input
                    type="text"
                    value={smartsheetLink}
                    onChange={(e) => setSmartsheetLink(e.target.value)}
                    className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                />
            </div>

            {/* Smartsheet API Key */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 text-black">Smartsheet API Key</label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        type="password"
                        value={smartsheetApiKey}
                        onChange={(e) => setSmartsheetApiKey(e.target.value)}
                        className="flex-1 px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                    />
                    <button
                        onClick={handleStoreApiKey}
                        className="px-4 md:px-6 py-2 md:py-3 text-sm md:text-base border-2 border-gray-900 rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap text-black"
                    >
                        Store API Key
                    </button>
                </div>
            </div>

            {/* Map Project Sub-Jobs Section */}
            <div className="mb-6">
                <h3 className="text-lg md:text-xl mb-4 text-black">Map Project Sub–Jobs ' to Project Fields</h3>

                {/* OneDrive API Key */}
                <div className="mb-4 flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                    <label className="text-base md:text-lg md:min-w-[200px] text-black">OneDrive API Key</label>
                    <select
                        value={columnMappings.column1}
                        onChange={(e) => setColumnMappings(prev => ({ ...prev, column1: e.target.value }))}
                        className="flex-1 px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                    >
                        <option>Column 1 – Project Name</option>
                        <option>Column 2 – Status</option>
                        <option>Column 3 – Location</option>
                    </select>
                </div>

                {/* Root Folder Path */}
                <div className="mb-4 flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                    <label className="text-base md:text-lg md:min-w-[200px] text-black">Root Folder Path</label>
                    <select
                        value={columnMappings.column2}
                        onChange={(e) => setColumnMappings(prev => ({ ...prev, column2: e.target.value }))}
                        className="flex-1 px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                    >
                        <option>Column 2 – Status</option>
                        <option>Column 1 – Project Name</option>
                        <option>Column 3 – Location</option>
                    </select>
                </div>

                {/* Sub-Folders and Column Mappings */}
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                    {/* Left Column - Folder Selection */}
                    <div className="flex-1">
                        <label className="block text-base md:text-lg mb-3 text-black">
                            Select Sub-Folders to Create<br />for Each Job
                        </label>
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.cadDrawings}
                                    onChange={() => handleFolderToggle('cadDrawings')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">CAD Drawings</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.rams}
                                    onChange={() => handleFolderToggle('rams')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">RAMS</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.fabPhotos}
                                    onChange={() => handleFolderToggle('fabPhotos')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">FAB Photos</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.delivery}
                                    onChange={() => handleFolderToggle('delivery')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">Delivery</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.installation}
                                    onChange={() => handleFolderToggle('installation')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">Installation</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.installSignOff}
                                    onChange={() => handleFolderToggle('installSignOff')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">Install Sign-off</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.fabIssues}
                                    onChange={() => handleFolderToggle('fabIssues')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">FAB Issues</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.dayWork}
                                    onChange={() => handleFolderToggle('dayWork')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">Day Work</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={folders.snagItems}
                                    onChange={() => handleFolderToggle('snagItems')}
                                    className="w-5 h-5"
                                />
                                <span className="text-base md:text-lg text-black">Snag Items</span>
                            </label>
                        </div>
                    </div>

                    {/* Right Column - Column Mappings */}
                    <div className="flex-1 space-y-3">
                        <select
                            value={columnMappings.column3}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column3: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option>Column 3 – Location</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column4}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column4: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option>Column 4 – Client Name</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column5}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column5: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option>Column 5 – Client Email</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column6}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column6: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option>Column 6 – Client Phone</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column7}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column7: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        >
                            <option>Column 7 – Site Agent</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-8">
                <button
                    onClick={handleValidateConnection}
                    className="px-6 md:px-8 py-2 md:py-3 text-sm md:text-base bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                    Validate Connection
                </button>
                <button
                    onClick={handleSaveConfiguration}
                    className="px-6 md:px-8 py-2 md:py-3 text-sm md:text-base border-2 border-gray-900 rounded-lg hover:bg-gray-100 transition-colors text-black"
                >
                    Save Configuration
                </button>
                <button
                    onClick={handleCancel}
                    className="px-6 md:px-8 py-2 md:py-3 text-sm md:text-base border-2 border-gray-900 rounded-lg hover:bg-gray-100 transition-colors text-black"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}
