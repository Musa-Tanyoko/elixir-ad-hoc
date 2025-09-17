import { createTRPCRouter, publicProcedure } from './trpc';
import { z } from 'zod';
// Temporarily comment out router imports to isolate the issue
// import { projectRouter } from './routers/project';
// import { wizardRouter } from './routers/wizard';
// import { deliverableRouter } from './routers/deliverable';
// import { adminRouter } from './routers/admin';
// import { agentPolicyRouter } from './routers/agentPolicy';

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  // Temporarily create a simple router to test deployment
  hello: publicProcedure
    .input(z.object({ name: z.string() }))
    .query(({ input }) => {
      return { message: `Hello ${input.name}!` };
    }),
  // project: projectRouter,
  // wizard: wizardRouter,
  // deliverable: deliverableRouter,
  // admin: adminRouter,
  // agentPolicy: agentPolicyRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
