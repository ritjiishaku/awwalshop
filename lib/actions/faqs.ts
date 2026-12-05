'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { logAdminActivity } from '@/lib/activity'
import { actionError, type ActionResult } from '@/lib/actions/shared'
import { faqSchema, type FaqInput } from '@/lib/validations'

function revalidateFaqs() {
  revalidatePath('/admin')
  revalidatePath('/')
}

export async function createFaq(
  input: FaqInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireAdmin()
    const parsed = faqSchema.safeParse(input)

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid FAQ data.',
      }
    }

    const data = parsed.data
    const faq = await prisma.faq.create({
      data: {
        question: data.question,
        answer: data.answer,
        isPublished: data.isPublished,
        sortOrder: data.sortOrder,
      },
    })

    await logAdminActivity({
      adminId: session.user.id,
      action: 'CREATE',
      entityType: 'Faq',
      entityId: faq.id,
      description: `Created FAQ “${faq.question}”.`,
    })

    revalidateFaqs()
    return { success: true, data: { id: faq.id } }
  } catch (error) {
    return actionError(error, 'Unable to create FAQ.')
  }
}

export async function updateFaq(
  id: string,
  input: FaqInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireAdmin()
    const parsed = faqSchema.safeParse(input)

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid FAQ data.',
      }
    }

    const data = parsed.data
    const faq = await prisma.faq.update({
      where: { id },
      data: {
        question: data.question,
        answer: data.answer,
        isPublished: data.isPublished,
        sortOrder: data.sortOrder,
      },
    })

    await logAdminActivity({
      adminId: session.user.id,
      action: 'UPDATE',
      entityType: 'Faq',
      entityId: faq.id,
      description: `Updated FAQ “${faq.question}”.`,
    })

    revalidateFaqs()
    return { success: true, data: { id: faq.id } }
  } catch (error) {
    return actionError(error, 'Unable to update FAQ.')
  }
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  try {
    const session = await requireAdmin()
    const faq = await prisma.faq.findUnique({
      where: { id },
      select: { question: true },
    })

    if (!faq) return { success: false, error: 'FAQ not found.' }

    await prisma.faq.delete({ where: { id } })

    await logAdminActivity({
      adminId: session.user.id,
      action: 'DELETE',
      entityType: 'Faq',
      entityId: id,
      description: `Deleted FAQ “${faq.question}”.`,
    })

    revalidateFaqs()
    return { success: true }
  } catch (error) {
    return actionError(error, 'Unable to delete FAQ.')
  }
}
