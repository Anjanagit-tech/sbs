"use client";

import { useState } from 'react';
import { Save, X, Shield, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function GeneralConfigurationPage() {
    const [emailConfig, setEmailConfig] = useState({
        smtpServer: 'smtp.gmail.com',
        smtpPort: '587',
        username: 'notifications@sbs.com',
        password: '**********',
    });

    const [fileConfig, setFileConfig] = useState({
        photoFormats: ['JPG', 'JPEG', 'PNG', 'HEIC'],
        maxPhotoSize: '10',
        videoFormats: ['MP4', 'MOV', 'AVI'],
        maxVideoSize: '100',
        documentFormats: ['PDF', 'DOC', 'DOCX', 'XLS', 'XLSX'],
        maxDocumentSize: '25',
    });

    const [autoApprove, setAutoApprove] = useState(false);

    const [mobileRoles, setMobileRoles] = useState({
        siteInstallers: true,
        deliveryDrivers: true,
        projectManagement: true,
        management: true,
        fabrication: true,
    });

    const [newFormat, setNewFormat] = useState('');
    const [addingFormatType, setAddingFormatType] = useState<'photo' | 'video' | 'document' | null>(null);

    const [passwordPolicy, setPasswordPolicy] = useState({
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true,
        passwordExpiry: '90',
        preventReuse: '5',
    });

    const [accountLockout, setAccountLockout] = useState({
        enabled: true,
        maxAttempts: '5',
        lockoutDuration: '30',
        resetAfter: '60',
    });

    const handleAddFormat = () => {
        if (!newFormat.trim() || !addingFormatType) return;

        const formatUpper = newFormat.trim().toUpperCase();

        setFileConfig(prev => ({
            ...prev,
            [`${addingFormatType}Formats`]: [...(prev as any)[`${addingFormatType}Formats`], formatUpper]
        }));

        setNewFormat('');
        setAddingFormatType(null);
    };

    const handleRemoveFormat = (type: 'photo' | 'video' | 'document', format: string) => {
        setFileConfig(prev => ({
            ...prev,
            [`${type}Formats`]: (prev as any)[`${type}Formats`].filter((f: string) => f !== format)
        }));
    };

    const handleSave = () => {
        toast.success('Configuration saved successfully!');
        console.log('Email Config:', emailConfig);
        console.log('File Config:', fileConfig);
        console.log('Auto Approve:', autoApprove);
        console.log('Mobile Roles:', mobileRoles);
        console.log('Password Policy:', passwordPolicy);
        console.log('Account Lockout:', accountLockout);
    };

    const FormatChips = ({ formats, type }: { formats: string[], type: 'photo' | 'video' | 'document' }) => (
        <div className="flex flex-wrap gap-2">
            {formats.map((format) => (
                <span key={format} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm border border-blue-300">
                    {format}
                    <button
                        onClick={() => handleRemoveFormat(type, format)}
                        className="hover:bg-blue-200 rounded-full p-0.5"
                    >
                        <X className="w-3 h-3" />
                    </button>
                </span>
            ))}
            <button
                onClick={() => setAddingFormatType(type)}
                className="px-3 py-1 border-2 border-dashed border-gray-300 rounded-full text-sm text-gray-600 hover:border-blue-500 hover:text-blue-600"
            >
                + Add
            </button>
        </div>
    );

    const PasswordStrengthIndicator = () => {
        const requirements = [
            { met: passwordPolicy.minLength >= 8, text: `Minimum ${passwordPolicy.minLength} characters` },
            { met: passwordPolicy.requireUppercase, text: 'Uppercase letter' },
            { met: passwordPolicy.requireLowercase, text: 'Lowercase letter' },
            { met: passwordPolicy.requireNumbers, text: 'Number' },
            { met: passwordPolicy.requireSpecialChars, text: 'Special character' },
        ];

        return (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs font-semibold text-gray-700 mb-2">Password Requirements:</p>
                <ul className="space-y-1">
                    {requirements.map((req, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-xs">
                            {req.met ? (
                                <Shield className="w-3 h-3 text-green-600" />
                            ) : (
                                <div className="w-3 h-3 rounded-full border-2 border-gray-300" />
                            )}
                            <span className={req.met ? 'text-gray-700' : 'text-gray-400'}>{req.text}</span>
                        </li>
                    ))}
                </ul>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl mb-2 text-black">General Configuration</h1>
                    <p className="text-gray-600">Configure system-wide settings</p>
                </div>
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Save className="w-5 h-5" />
                    Save Configuration
                </button>
            </div>

            {/* Email Gateway Configuration */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
                <h2 className="text-xl mb-4 text-black">Email Gateway Configuration</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm mb-2 text-black">SMTP Server</label>
                        <input
                            type="text"
                            value={emailConfig.smtpServer}
                            onChange={(e) => setEmailConfig({ ...emailConfig, smtpServer: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">SMTP Port</label>
                        <input
                            type="text"
                            value={emailConfig.smtpPort}
                            onChange={(e) => setEmailConfig({ ...emailConfig, smtpPort: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Username</label>
                        <input
                            type="text"
                            value={emailConfig.username}
                            onChange={(e) => setEmailConfig({ ...emailConfig, username: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-2 text-black">Password</label>
                        <input
                            type="password"
                            value={emailConfig.password}
                            onChange={(e) => setEmailConfig({ ...emailConfig, password: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>
                </div>
            </div>

            {/* Password Policy */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Shield className="w-6 h-6 text-blue-600" />
                    <h2 className="text-xl font-bold text-black">Password Policy</h2>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm mb-2 font-medium text-black">Minimum Password Length</label>
                        <input
                            type="number"
                            min="6"
                            max="20"
                            value={passwordPolicy.minLength}
                            onChange={(e) => setPasswordPolicy({ ...passwordPolicy, minLength: Number(e.target.value) })}
                            className="w-full md:w-48 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={passwordPolicy.requireUppercase}
                                onChange={(e) => setPasswordPolicy({ ...passwordPolicy, requireUppercase: e.target.checked })}
                                className="w-5 h-5"
                            />
                            <div>
                                <span className="text-sm font-medium text-black">Require Uppercase Letter</span>
                                <p className="text-xs text-gray-600">At least one uppercase letter (A-Z)</p>
                            </div>
                        </label>

                        <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={passwordPolicy.requireLowercase}
                                onChange={(e) => setPasswordPolicy({ ...passwordPolicy, requireLowercase: e.target.checked })}
                                className="w-5 h-5"
                            />
                            <div>
                                <span className="text-sm font-medium text-black">Require Lowercase Letter</span>
                                <p className="text-xs text-gray-600">At least one lowercase letter (a-z)</p>
                            </div>
                        </label>

                        <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={passwordPolicy.requireNumbers}
                                onChange={(e) => setPasswordPolicy({ ...passwordPolicy, requireNumbers: e.target.checked })}
                                className="w-5 h-5"
                            />
                            <div>
                                <span className="text-sm font-medium text-black">Require Number</span>
                                <p className="text-xs text-gray-600">At least one numeric digit (0-9)</p>
                            </div>
                        </label>

                        <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={passwordPolicy.requireSpecialChars}
                                onChange={(e) => setPasswordPolicy({ ...passwordPolicy, requireSpecialChars: e.target.checked })}
                                className="w-5 h-5"
                            />
                            <div>
                                <span className="text-sm font-medium text-black">Require Special Character</span>
                                <p className="text-xs text-gray-600">At least one special character (!@#$%^&*)</p>
                            </div>
                        </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                        <div>
                            <label className="block text-sm mb-2 font-medium text-black">Password Expiry (days)</label>
                            <select
                                value={passwordPolicy.passwordExpiry}
                                onChange={(e) => setPasswordPolicy({ ...passwordPolicy, passwordExpiry: e.target.value })}
                                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                            >
                                <option value="never">Never expire</option>
                                <option value="30">30 days</option>
                                <option value="60">60 days</option>
                                <option value="90">90 days</option>
                                <option value="180">180 days</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm mb-2 font-medium text-black">Prevent Password Reuse</label>
                            <select
                                value={passwordPolicy.preventReuse}
                                onChange={(e) => setPasswordPolicy({ ...passwordPolicy, preventReuse: e.target.value })}
                                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                            >
                                <option value="0">No restriction</option>
                                <option value="3">Last 3 passwords</option>
                                <option value="5">Last 5 passwords</option>
                                <option value="10">Last 10 passwords</option>
                            </select>
                        </div>
                    </div>

                    <PasswordStrengthIndicator />
                </div>
            </div>

            {/* Account Lockout Policy */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Lock className="w-6 h-6 text-red-600" />
                    <h2 className="text-xl font-bold text-black">Account Lockout Policy</h2>
                </div>

                <div className="space-y-4">
                    <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={accountLockout.enabled}
                            onChange={(e) => setAccountLockout({ ...accountLockout, enabled: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <div>
                            <span className="text-sm font-medium text-black">Enable Account Lockout</span>
                            <p className="text-xs text-gray-600">Lock user accounts after failed login attempts</p>
                        </div>
                    </label>

                    {accountLockout.enabled && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-8">
                            <div>
                                <label className="block text-sm mb-2 font-medium text-black">Max Failed Attempts</label>
                                <select
                                    value={accountLockout.maxAttempts}
                                    onChange={(e) => setAccountLockout({ ...accountLockout, maxAttempts: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                                >
                                    <option value="3">3 attempts</option>
                                    <option value="5">5 attempts</option>
                                    <option value="10">10 attempts</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm mb-2 font-medium text-black">Lockout Duration (min)</label>
                                <select
                                    value={accountLockout.lockoutDuration}
                                    onChange={(e) => setAccountLockout({ ...accountLockout, lockoutDuration: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                                >
                                    <option value="15">15 minutes</option>
                                    <option value="30">30 minutes</option>
                                    <option value="60">1 hour</option>
                                    <option value="1440">24 hours</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm mb-2 font-medium text-black">Reset Counter After (min)</label>
                                <select
                                    value={accountLockout.resetAfter}
                                    onChange={(e) => setAccountLockout({ ...accountLockout, resetAfter: e.target.value })}
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                                >
                                    <option value="30">30 minutes</option>
                                    <option value="60">1 hour</option>
                                    <option value="120">2 hours</option>
                                    <option value="1440">24 hours</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-sm text-red-800">
                            <strong>Warning:</strong> Strict lockout policies can prevent legitimate users from accessing the system.
                            Ensure you have a process to unlock accounts manually.
                        </p>
                    </div>
                </div>
            </div>

            {/* File Format & Upload Size */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
                <h2 className="text-xl mb-4 text-black">File Format & Upload Size Setup</h2>

                <div className="space-y-6">
                    {/* Photo Settings */}
                    <div>
                        <label className="block text-sm mb-2 font-medium text-black">Photo Formats</label>
                        <FormatChips formats={fileConfig.photoFormats} type="photo" />
                        <div className="mt-3">
                            <label className="block text-sm mb-2 text-black">Max Photo Upload Size (MB)</label>
                            <input
                                type="number"
                                value={fileConfig.maxPhotoSize}
                                onChange={(e) => setFileConfig({ ...fileConfig, maxPhotoSize: e.target.value })}
                                className="w-full md:w-48 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                            />
                        </div>
                    </div>

                    {/* Video Settings */}
                    <div className="pt-4 border-t border-gray-200">
                        <label className="block text-sm mb-2 font-medium text-black">Video Formats</label>
                        <FormatChips formats={fileConfig.videoFormats} type="video" />
                        <div className="mt-3">
                            <label className="block text-sm mb-2 text-black">Max Video Upload Size (MB)</label>
                            <input
                                type="number"
                                value={fileConfig.maxVideoSize}
                                onChange={(e) => setFileConfig({ ...fileConfig, maxVideoSize: e.target.value })}
                                className="w-full md:w-48 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                            />
                        </div>
                    </div>

                    {/* Document Settings */}
                    <div className="pt-4 border-t border-gray-200">
                        <label className="block text-sm mb-2 font-medium text-black">Document Formats</label>
                        <FormatChips formats={fileConfig.documentFormats} type="document" />
                        <div className="mt-3">
                            <label className="block text-sm mb-2 text-black">Max Document Upload Size (MB)</label>
                            <input
                                type="number"
                                value={fileConfig.maxDocumentSize}
                                onChange={(e) => setFileConfig({ ...fileConfig, maxDocumentSize: e.target.value })}
                                className="w-full md:w-48 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                            />
                        </div>
                    </div>

                    {/* Auto Approve */}
                    <div className="pt-4 border-t border-gray-200">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={autoApprove}
                                onChange={(e) => setAutoApprove(e.target.checked)}
                                className="w-5 h-5"
                            />
                            <div>
                                <span className="text-sm font-medium text-black">Auto Approve Uploads</span>
                                <p className="text-xs text-gray-600">Automatically approve all uploads without manual review</p>
                            </div>
                        </label>
                    </div>
                </div>
            </div>

            {/* Mobile App Role Accessibility */}
            <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
                <h2 className="text-xl mb-4 text-black">Mobile App Role Accessibility</h2>
                <p className="text-sm text-gray-600 mb-4">Select which roles should have access to the mobile application</p>

                <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={mobileRoles.siteInstallers}
                            onChange={(e) => setMobileRoles({ ...mobileRoles, siteInstallers: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <span className="text-sm font-medium text-black">Site Installers</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={mobileRoles.deliveryDrivers}
                            onChange={(e) => setMobileRoles({ ...mobileRoles, deliveryDrivers: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <span className="text-sm font-medium text-black">Delivery Drivers</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={mobileRoles.projectManagement}
                            onChange={(e) => setMobileRoles({ ...mobileRoles, projectManagement: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <span className="text-sm font-medium text-black">SBS Project Management Team</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={mobileRoles.management}
                            onChange={(e) => setMobileRoles({ ...mobileRoles, management: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <span className="text-sm font-medium text-black">Management Team</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={mobileRoles.fabrication}
                            onChange={(e) => setMobileRoles({ ...mobileRoles, fabrication: e.target.checked })}
                            className="w-5 h-5"
                        />
                        <span className="text-sm font-medium text-black">Fabrication</span>
                    </label>
                </div>
            </div>

            {/* Add Format Modal */}
            {addingFormatType && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h2 className="text-xl mb-4">Add {addingFormatType.charAt(0).toUpperCase() + addingFormatType.slice(1)} Format</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm mb-2 text-black">Format Extension</label>
                                <input
                                    type="text"
                                    value={newFormat}
                                    onChange={(e) => setNewFormat(e.target.value)}
                                    placeholder="e.g., PNG, MP4, PDF"
                                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-700"
                                    onKeyPress={(e) => e.key === 'Enter' && handleAddFormat()}
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleAddFormat}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-black"
                                >
                                    Add Format
                                </button>
                                <button
                                    onClick={() => {
                                        setAddingFormatType(null);
                                        setNewFormat('');
                                    }}
                                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-black"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
