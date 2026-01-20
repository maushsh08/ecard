import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // 電子名刺API
  ecards: router({
    // ユーザーの名刺一覧取得
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserECards(ctx.user.id);
    }),
    
    // 名刺作成
    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          title: z.string(),
          company: z.string(),
          email: z.string(),
          phone: z.string().optional(),
          linkedin: z.string().optional(),
          portfolio: z.string().optional(),
          skills: z.string().optional(),
          photoUri: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.createECard({
          userId: ctx.user.id,
          ...input,
        });
      }),
    
    // 名刺削除
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await db.deleteECard(input.id, ctx.user.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
