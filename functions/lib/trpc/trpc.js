"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loggedProcedure = exports.protectedProcedure = exports.publicProcedure = exports.createTRPCRouter = void 0;
const server_1 = require("@trpc/server");
const t = server_1.initTRPC.context().create();
// Base router and procedure helpers
exports.createTRPCRouter = t.router;
exports.publicProcedure = t.procedure;
// Protected procedure that requires authentication
exports.protectedProcedure = t.procedure.use(({ ctx, next }) => {
    if (!ctx.user) {
        throw new server_1.TRPCError({ code: 'UNAUTHORIZED' });
    }
    return next({
        ctx: Object.assign(Object.assign({}, ctx), { user: ctx.user }),
    });
});
// Middleware for additional logging
exports.loggedProcedure = t.procedure.use(async ({ ctx, next, path, type }) => {
    const start = Date.now();
    console.log(`Starting ${type} procedure: ${path}`);
    const result = await next();
    const durationMs = Date.now() - start;
    console.log(`Completed ${type} procedure: ${path} in ${durationMs}ms`);
    return result;
});
//# sourceMappingURL=trpc.js.map