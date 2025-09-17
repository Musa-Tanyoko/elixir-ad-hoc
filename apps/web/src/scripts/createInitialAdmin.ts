import { setupAdminUser } from './setupAdmin';

// Replace these with your desired admin credentials
const ADMIN_EMAIL = 'mukuka@hytel.io';
const ADMIN_PASSWORD = 'your-secure-password';

async function createInitialAdmin() {
    try {
        await setupAdminUser(ADMIN_EMAIL, ADMIN_PASSWORD);
        console.log('Initial admin user created successfully');
    } catch (error) {
        console.error('Error creating initial admin:', error);
    }
}

// Run the setup
createInitialAdmin();

