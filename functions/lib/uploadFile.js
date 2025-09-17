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
exports.uploadFile = void 0;
const functions = __importStar(require("firebase-functions/v2"));
const admin = __importStar(require("firebase-admin"));
const cors_1 = __importDefault(require("cors"));
const corsHandler = (0, cors_1.default)({
    origin: true,
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400 // 24 hours
});
// Initialize admin if not already initialized
if (!admin.apps.length) {
    admin.initializeApp();
}
exports.uploadFile = functions.https.onRequest(async (req, res) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        res.set('Access-Control-Allow-Origin', '*');
        res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.set('Access-Control-Max-Age', '86400');
        res.status(204).send('');
        return;
    }
    return corsHandler(req, res, async () => {
        try {
            if (req.method !== 'POST') {
                res.status(405).send('Method Not Allowed');
                return;
            }
            // Check authentication
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                res.status(401).send('Unauthorized');
                return;
            }
            const idToken = authHeader.split('Bearer ')[1];
            try {
                const decodedToken = await admin.auth().verifyIdToken(idToken);
                if (!decodedToken) {
                    res.status(401).send('Invalid token');
                    return;
                }
            }
            catch (error) {
                console.error('Token verification error:', error);
                res.status(401).send('Invalid token');
                return;
            }
            // Get file data from request
            const { taskId, filename, contentType, data } = req.body;
            if (!taskId || !filename || !contentType || !data) {
                res.status(400).send('Missing required fields');
                return;
            }
            try {
                // Convert base64 to buffer
                const base64Data = data.split(',')[1] || data;
                const buffer = Buffer.from(base64Data, 'base64');
                // Get bucket reference
                const bucket = admin.storage().bucket('hytel-elixir.appspot.com');
                // Create file in bucket
                const filePath = `mockups/${taskId}/${filename}`;
                const file = bucket.file(filePath);
                // Upload file
                await file.save(buffer, {
                    metadata: {
                        contentType,
                        metadata: {
                            taskId,
                            originalName: filename
                        }
                    }
                });
                // Make file public
                await file.makePublic();
                // Get public URL
                const publicUrl = `https://storage.googleapis.com/hytel-elixir.appspot.com/${filePath}`;
                res.status(200).json({ url: publicUrl });
            }
            catch (error) {
                console.error('File upload error:', error);
                res.status(500).send(`File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
                return;
            }
        }
        catch (error) {
            console.error('Upload error:', error);
            res.status(500).send(error instanceof Error ? error.message : 'Unknown error');
        }
    });
});
//# sourceMappingURL=uploadFile.js.map