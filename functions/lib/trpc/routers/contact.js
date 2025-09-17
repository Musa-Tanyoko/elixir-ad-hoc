"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactRouter = void 0;
const trpc_1 = require("../trpc");
const email_1 = require("../../services/email");
const server_1 = require("@trpc/server");
exports.contactRouter = (0, trpc_1.router)({
    sendMessage: trpc_1.publicProcedure
        .input(email_1.contactFormSchema)
        .mutation(async ({ input }) => {
        try {
            // Validate input
            const validatedData = email_1.contactFormSchema.parse(input);
            // Send email to company
            await email_1.EmailService.sendContactFormEmail(validatedData);
            // Send auto-reply to user
            await email_1.EmailService.sendAutoReplyEmail(validatedData);
            return {
                success: true,
                message: 'Message sent successfully'
            };
        }
        catch (error) {
            console.error('Error in sendMessage:', error);
            if (error instanceof server_1.TRPCError) {
                throw error;
            }
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to send message. Please try again later.',
            });
        }
    })
});
//# sourceMappingURL=contact.js.map