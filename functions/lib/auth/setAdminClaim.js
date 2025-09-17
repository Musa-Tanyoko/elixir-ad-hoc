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
exports.setAdminClaim = void 0;
const functions = __importStar(require("firebase-functions/v2"));
const auth_1 = require("firebase-admin/auth");
exports.setAdminClaim = functions.https.onCall(async (data, context) => {
    // Only allow this to be called by existing admins
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in.');
    }
    const callerEmail = context.auth.token.email;
    if (!callerEmail || !callerEmail.endsWith('@hytel.io')) {
        throw new functions.https.HttpsError('permission-denied', 'Only @hytel.io users can set admin claims.');
    }
    const targetUid = data.uid;
    const targetEmail = data.email;
    if (!targetUid || !targetEmail) {
        throw new functions.https.HttpsError('invalid-argument', 'Must provide uid and email.');
    }
    // Set admin claim for @hytel.io emails
    if (targetEmail.endsWith('@hytel.io')) {
        await (0, auth_1.getAuth)().setCustomUserClaims(targetUid, { admin: true });
        return { success: true, message: 'Admin claim set successfully.' };
    }
    return { success: false, message: 'User is not eligible for admin claim.' };
});
//# sourceMappingURL=setAdminClaim.js.map