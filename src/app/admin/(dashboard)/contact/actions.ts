'use server';

import { revalidatePath } from 'next/cache';
import { assertAdmin } from '@/lib/auth';
import { execute } from '@/lib/db';

const STATUSES = ['new', 'read', 'replied', 'archived'] as const;
export type MessageStatus = (typeof STATUSES)[number];

export async function setMessageStatus(id: string, status: MessageStatus): Promise<void> {
  await assertAdmin();
  if (!STATUSES.includes(status)) return;
  await execute(`UPDATE contact_messages SET status = ? WHERE id = ?`, [status, id]);
  revalidatePath('/admin/contact');
  revalidatePath('/admin');
}

export async function deleteMessage(id: string): Promise<void> {
  await assertAdmin();
  await execute(`DELETE FROM contact_messages WHERE id = ?`, [id]);
  revalidatePath('/admin/contact');
  revalidatePath('/admin');
}
