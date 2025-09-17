// List of admin email addresses
const ADMIN_EMAILS = [
    'mukuka@hytel.io',
    // Add more admin emails here, for example:
    // 'another-admin@example.com',
]; // Add your email here

export const isAdmin = (email: string | null): boolean => {
    if (!email) return false;
    return ADMIN_EMAILS.includes(email);
};
