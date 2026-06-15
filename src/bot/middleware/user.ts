import type { Context, NextFunction } from 'grammy';
import { findOrCreateUser } from '../../db/supabase.js';
import type { User } from '../../types/index.js';

export type BotContext = Context & { user: User };

const defaultTimezone = process.env.DEFAULT_TIMEZONE ?? 'Asia/Almaty';

export async function userMiddleware(ctx: BotContext, next: NextFunction) {
  const from = ctx.from;
  if (!from) return;

  ctx.user = await findOrCreateUser(
    from.id,
    from.username,
    from.first_name,
    defaultTimezone,
  );

  await next();
}
