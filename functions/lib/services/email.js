"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = exports.contactFormSchema = void 0;
const mail_1 = __importDefault(require("@sendgrid/mail"));
const zod_1 = require("zod");
// Email validation schema
exports.contactFormSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Invalid email address'),
    message: zod_1.z.string().min(10, 'Message must be at least 10 characters'),
});
// Initialize SendGrid with API key
if (!process.env.SENDGRID_API_KEY) {
    throw new Error('SENDGRID_API_KEY environment variable is not set');
}
mail_1.default.setApiKey(process.env.SENDGRID_API_KEY);
class EmailService {
    static async sendContactFormEmail(data) {
        const { name, email, message } = data;
        const msg = {
            to: this.TO_EMAIL,
            from: this.FROM_EMAIL,
            replyTo: email,
            subject: `New Contact Form Submission from ${name}`,
            text: `
Name: ${name}
Email: ${email}
Message:
${message}
            `,
            html: `
<h2>New Contact Form Submission</h2>
<p><strong>Name:</strong> ${name}</p>
<p><strong>Email:</strong> ${email}</p>
<h3>Message:</h3>
<p>${message.replace(/\n/g, '<br>')}</p>
            `,
        };
        try {
            await mail_1.default.send(msg);
        }
        catch (error) {
            console.error('Error sending email:', error);
            throw new Error('Failed to send email');
        }
    }
    static async sendAutoReplyEmail(data) {
        const { name, email } = data;
        const msg = {
            to: email,
            from: this.FROM_EMAIL,
            subject: 'Thank you for contacting HYTEL ELIXIR',
            text: `
Dear ${name},

Thank you for reaching out to HYTEL ELIXIR. We have received your message and will get back to you as soon as possible.

Best regards,
The HYTEL ELIXIR Team
            `,
            html: `
<h2>Thank you for contacting HYTEL ELIXIR</h2>
<p>Dear ${name},</p>
<p>Thank you for reaching out to HYTEL ELIXIR. We have received your message and will get back to you as soon as possible.</p>
<br>
<p>Best regards,<br>The HYTEL ELIXIR Team</p>
            `,
        };
        try {
            await mail_1.default.send(msg);
        }
        catch (error) {
            console.error('Error sending auto-reply:', error);
            // Don't throw error for auto-reply failures
        }
    }
}
exports.EmailService = EmailService;
EmailService.FROM_EMAIL = 'noreply@hytelelixir.com';
EmailService.TO_EMAIL = 'contact@hytelelixir.com';
//# sourceMappingURL=email.js.map