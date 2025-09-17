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
Object.defineProperty(exports, "__esModule", { value: true });
exports.onUserCreated = void 0;
const functions = __importStar(require("firebase-functions/v1"));
const admin = __importStar(require("firebase-admin"));
exports.onUserCreated = functions.auth.user().onCreate(async (user) => {
    var _a;
    try {
        const db = admin.firestore();
        const adminsRef = db.doc('users/admins');
        const adminsDoc = await adminsRef.get();
        if (!adminsDoc.exists) {
            console.log('Admins document does not exist. Creating...');
            await adminsRef.set({
                adminUids: [],
                adminEmails: ['mukuka@hytel.io', '*.hytel.io'],
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
        }
        // Check if user's email matches admin patterns
        const adminData = adminsDoc.data();
        const adminEmails = (adminData === null || adminData === void 0 ? void 0 : adminData.adminEmails) || [];
        const isAdmin = adminEmails.some((pattern) => {
            var _a;
            if (pattern.startsWith('*.')) {
                const domain = pattern.slice(1); // Remove *
                return (_a = user.email) === null || _a === void 0 ? void 0 : _a.endsWith(domain);
            }
            return user.email === pattern;
        });
        if (isAdmin) {
            // Add user to admin UIDs
            await adminsRef.update({
                adminUids: admin.firestore.FieldValue.arrayUnion(user.uid),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
            // Set admin custom claim
            await admin.auth().setCustomUserClaims(user.uid, { admin: true });
        }
        // Create user document
        const userRef = db.doc(`users/${user.uid}`);
        await userRef.set({
            email: user.email,
            displayName: user.displayName || ((_a = user.email) === null || _a === void 0 ? void 0 : _a.split('@')[0]),
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastSignInTime: admin.firestore.FieldValue.serverTimestamp(),
            isAdmin: isAdmin
        }, { merge: true });
    }
    catch (error) {
        console.error('Error in onUserCreated:', error);
    }
});
//# sourceMappingURL=onUserCreated.js.map