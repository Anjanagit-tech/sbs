/**
 * Role Mapping Utility
 *
 * Backend roles are often labeled differently from what the user expects.
 * This utility ensures consistent labeling across the application.
 */

export const ROLE_LABELS: Record<string, string> = {
    'Site Team': 'Manager',    // Backend 'Site Team' -> UI 'Manager'
    'Manager': 'Site Team',    // Backend 'Manager' -> UI 'Site Team'
    'Project Manager': 'Project Manager',
    'Subcontractor': 'Subcontractor',
    'Fabrication': 'Fabrication',
    'QS': 'QS',
    'Delivery Driver': 'Delivery Driver',
    'Designer': 'Designer',
    'Management': 'Management',
    'Admin': 'Admin',
    'User': 'User',
    'Read-only': 'Read-only',
};

/**
 * Gets the display label for a role value from the backend
 */
export const getRoleLabel = (role: string): string => {
    return ROLE_LABELS[role] || role;
};

/**
 * Gets the backend value for a display label (if needed)
 */
export const getRoleValueFromLabel = (label: string): string => {
    const inverted = Object.entries(ROLE_LABELS).find(([_, l]) => l === label);
    return inverted ? inverted[0] : label;
};
