/**
 * Role Mapping Utility
 *
 * Backend roles are often labeled differently from what the user expects.
 * This utility ensures consistent labeling across the application.
 */

/**
 * Role Mapping Utility
 *
 * Dynamically normalizes role names from the backend.
 * Converts 'SUPER_ADMIN' -> 'Super Admin', 'site_team' -> 'Site Team', etc.
 */

export const getRoleLabel = (role: string): string => {
    if (!role) return '';

    // Handle special cases strictly if needed, otherwise use generic formatting
    if (role === 'QS') return 'QS';

    return role
        .toLowerCase()
        .split(/[_\s-]+/) // Split by underscore, space, or hyphen
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

/**
 * Legacy support for getting backend value - now just returns the label as backend matches label 
 * or we rely on the normalized value.
 */
export const getRoleValueFromLabel = (label: string): string => {
    return label;
};

