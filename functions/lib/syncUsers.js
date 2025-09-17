"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncAllUsers = void 0;
const functions = __importStar(require("firebase-functions"));
const index_1 = require("./index");
const cors_1 = __importDefault(require("cors"));
// Initialize CORS middleware
const corsHandler = (0, cors_1.default)({
    origin: true, // Allow any origin in development
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
});
exports.syncAllUsers = functions.https.onRequest((req, res) => {
    // Enable CORS using the 'cors' middleware
    return corsHandler(req, res, async () => {
        try {
            // Only allow POST requests
            if (req.method !== 'POST') {
                res.status(405).json({ error: 'Method Not Allowed' });
                return;
            }
            // Get all users from Firebase Auth
            const listUsersResult = await index_1.admin.auth().listUsers();
            const users = listUsersResult.users;
            // For each user, create or update their document in Firestore
            const batch = index_1.admin.firestore().batch();
            const timestamp = index_1.admin.firestore.FieldValue.serverTimestamp();
            for (const user of users) {
                const userRef = index_1.admin.firestore().collection('users').doc(user.uid);
                batch.set(userRef, {
                    email: user.email,
                    createdAt: timestamp,
                    lastSignInTime: timestamp,
                    projectCount: 0
                }, { merge: true }); // Use merge to preserve existing data
            }
            // Commit the batch
            await batch.commit();
            res.status(200).json({
                message: 'Successfully synced users',
                count: users.length
            });
        }
        catch (error) {
            console.error('Error syncing users:', error);
            res.status(500).json({
                error: 'Failed to sync users',
                details: (error === null || error === void 0 ? void 0 : error.message) || 'Unknown error occurred'
            });
        }
    });
});
//# sourceMappingURL=syncUsers.js.map