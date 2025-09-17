import { initTRPC, TRPCError } from '@trpc/server';
import { Context } from './context';

const t = initTRPC.context<Context>().create();

// Base router and procedure helpers
export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

// Protected procedure that requires authentication
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user, // user is now non-null
    },
  });
});

// Middleware for additional logging
export const loggedProcedure = t.procedure.use(async ({ ctx, next, path, type }) => {
  const start = Date.now();
  console.log(`Starting ${type} procedure: ${path}`);
  
  const result = await next();
  
  const durationMs = Date.now() - start;
  console.log(`Completed ${type} procedure: ${path} in ${durationMs}ms`);
  
  return result;
});
