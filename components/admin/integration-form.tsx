"use client";

import { useState } from 'react';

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

export function IntegrationForm() {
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
        console.log('Storing API key...');
        // API key storage logic would go here
    };

    const handleValidateConnection = () => {
        console.log('Validating connection...');
        // Connection validation logic would go here
    };

    const handleSaveConfiguration = () => {
        console.log('Saving configuration...', {
            integrationType,
            excelFileLocation,
            sheetName,
            smartsheetLink,
            oneDriveApiKey,
            rootFolderPath,
            folders,
            columnMappings,
        });
        // Save configuration logic would go here
    };

    const handleCancel = () => {
        console.log('Cancelling...');
        // Reset or navigate away
    };

    return (
        <div className="bg-white rounded-lg border-2 border-gray-900 p-4 md:p-8 shadow-sm">
            {/* Integration Type Selection */}
            <div className="mb-6">
                <h2 className="text-xl md:text-2xl mb-4 font-bold text-gray-900">Integrate the application with</h2>
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                        <input
                            type="radio"
                            name="integration"
                            value="excel"
                            checked={integrationType === 'excel'}
                            onChange={() => setIntegrationType('excel')}
                            className="w-5 h-5 text-blue-600"
                        />
                        <span className="text-base md:text-lg font-medium">Excel</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                        <input
                            type="radio"
                            name="integration"
                            value="smartsheet"
                            checked={integrationType === 'smartsheet'}
                            onChange={() => setIntegrationType('smartsheet')}
                            className="w-5 h-5 text-blue-600"
                        />
                        <span className="text-base md:text-lg font-medium">Smartsheet</span>
                    </label>
                </div>
            </div>

            {/* Excel File Location */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 font-medium">Excel File Location</label>
                <input
                    type="text"
                    value={excelFileLocation}
                    onChange={(e) => setExcelFileLocation(e.target.value)}
                    placeholder="Add hyperlink to Office 365 or server file location"
                    className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                />
            </div>

            {/* Sheet Name */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 font-medium">Sheet Name</label>
                <input
                    type="text"
                    value={sheetName}
                    onChange={(e) => setSheetName(e.target.value)}
                    placeholder="Enter sheet name containing project details"
                    className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                />
            </div>

            {/* Smartsheet Link */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 font-medium">Smartsheet Link</label>
                <input
                    type="text"
                    value={smartsheetLink}
                    onChange={(e) => setSmartsheetLink(e.target.value)}
                    className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                />
            </div>

            {/* Smartsheet API Key */}
            <div className="mb-6">
                <label className="block text-base md:text-lg mb-2 font-medium">Smartsheet API Key</label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        type="password"
                        value={smartsheetApiKey}
                        onChange={(e) => setSmartsheetApiKey(e.target.value)}
                        className="flex-1 px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    <button
                        onClick={handleStoreApiKey}
                        className="px-4 md:px-6 py-2 md:py-3 text-sm md:text-base border-2 border-gray-900 rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap font-medium"
                    >
                        Store API Key
                    </button>
                </div>
            </div>

            {/* Map Project Sub-Jobs Section */}
            <div className="mb-6">
                <h3 className="text-lg md:text-xl mb-4 font-bold text-gray-900">Map Project Sub–Jobs ' to Project Fields</h3>

                {/* OneDrive API Key */}
                <div className="mb-4 flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                    <label className="text-base md:text-lg md:min-w-[200px] font-medium">OneDrive API Key</label>
                    <select
                        value={columnMappings.column1}
                        onChange={(e) => setColumnMappings(prev => ({ ...prev, column1: e.target.value }))}
                        className="flex-1 px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    >
                        <option>Column 1 – Project Name</option>
                        <option>Column 2 – Status</option>
                        <option>Column 3 – Location</option>
                    </select>
                </div>

                {/* Root Folder Path */}
                <div className="mb-4 flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                    <label className="text-base md:text-lg md:min-w-[200px] font-medium">Root Folder Path</label>
                    <select
                        value={columnMappings.column2}
                        onChange={(e) => setColumnMappings(prev => ({ ...prev, column2: e.target.value }))}
                        className="flex-1 px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    >
                        <option>Column 2 – Status</option>
                        <option>Column 1 – Project Name</option>
                        <option>Column 3 – Location</option>
                    </select>
                </div>

                {/* Sub-Folders and Column Mappings */}
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 mt-6">
                    {/* Left Column - Folder Selection */}
                    <div className="flex-1">
                        <label className="block text-base md:text-lg mb-3 font-bold">
                            Select Sub-Folders to Create<br />for Each Job
                        </label>
                        <div className="space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.cadDrawings}
                                    onChange={() => handleFolderToggle('cadDrawings')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">CAD Drawings</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.rams}
                                    onChange={() => handleFolderToggle('rams')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">RAMS</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.fabPhotos}
                                    onChange={() => handleFolderToggle('fabPhotos')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">FAB Photos</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.delivery}
                                    onChange={() => handleFolderToggle('delivery')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">Delivery</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.installation}
                                    onChange={() => handleFolderToggle('installation')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">Installation</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.installSignOff}
                                    onChange={() => handleFolderToggle('installSignOff')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">Install Sign-off</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.fabIssues}
                                    onChange={() => handleFolderToggle('fabIssues')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">FAB Issues</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.dayWork}
                                    onChange={() => handleFolderToggle('dayWork')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">Day Work</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                <input
                                    type="checkbox"
                                    checked={folders.snagItems}
                                    onChange={() => handleFolderToggle('snagItems')}
                                    className="w-5 h-5 text-blue-600 rounded"
                                />
                                <span className="text-base md:text-lg">Snag Items</span>
                            </label>
                        </div>
                    </div>

                    {/* Right Column - Column Mappings */}
                    <div className="flex-1 space-y-3">
                        <select
                            value={columnMappings.column3}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column3: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                        >
                            <option>Column 3 – Location</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column4}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column4: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                        >
                            <option>Column 4 – Client Name</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column5}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column5: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                        >
                            <option>Column 5 – Client Email</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column6}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column6: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                        >
                            <option>Column 6 – Client Phone</option>
                            <option>Column 1 – Project Name</option>
                            <option>Column 2 – Status</option>
                        </select>
                        <select
                            value={columnMappings.column7}
                            onChange={(e) => setColumnMappings(prev => ({ ...prev, column7: e.target.value }))}
                            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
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
                    className="px-6 md:px-8 py-2 md:py-3 text-sm md:text-base bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium shadow-md"
                >
                    Validate Connection
                </button>
                <button
                    onClick={handleSaveConfiguration}
                    className="px-6 md:px-8 py-2 md:py-3 text-sm md:text-base border-2 border-gray-900 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                >
                    Save Configuration
                </button>
                <button
                    onClick={handleCancel}
                    className="px-6 md:px-8 py-2 md:py-3 text-sm md:text-base border-2 border-gray-900 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}
