'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { logAdminActivity } from '@/lib/activity'
import { actionError, type ActionResult } from '@/lib/actions/shared'
import { testimonialSchema, type TestimonialInput } from '@/lib/validations'

function revalidateTestimonials() {
  revalidatePath('/admin')
  revalidatePath('/')
}

export async function createTestimonial(
  input: TestimonialInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireAdmin()
    const parsed = testimonialSchema.safeParse(input)

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid testimonial data.',
      }
    }

    const data = parsed.data
    const testimonial = await prisma.testimonial.create({
      data: {
        customerName: data.customerName,
        testimonialText: data.testimonialText,
        imageUrl: data.imageUrl || null,
        rating: data.rating,
        isPublished: data.isPublished,
        sortOrder: data.sortOrder,
      },
    })

    await logAdminActivity({
      adminId: session.user.id,
      action: 'CREATE',
      entityType: 'Testimonial',
      entityId: testimonial.id,
      description: `Created testimonial from “${testimonial.customerName}”.`,
    })

    revalidateTestimonials()
    return { success: true, data: { id: testimonial.id } }
  } catch (error) {
    return actionError(error, 'Unable to create testimonial.')
  }
}

export async function updateTestimonial(
  id: string,
  input: TestimonialInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireAdmin()
    const parsed = testimonialSchema.safeParse(input)

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid testimonial data.',
      }
    }

    const data = parsed.data
    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        customerName: data.customerName,
        testimonialText: data.testimonialText,
        imageUrl: data.imageUrl || null,
        rating: data.rating,
        isPublished: data.isPublished,
        sortOrder: data.sortOrder,
      },
    })

    await logAdminActivity({
      adminId: session.user.id,
      action: 'UPDATE',
      entityType: 'Testimonial',
      entityId: testimonial.id,
      description: `Updated testimonial from “${testimonial.customerName}”.`,
    })

    revalidateTestimonials()
    return { success: true, data: { id: testimonial.id } }
  } catch (error) {
    return actionError(error, 'Unable to update testimonial.')
  }
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  try {
    const session = await requireAdmin()
    const testimonial = await prisma.testimonial.findUnique({
      where: { id },
      select: { customerName: true },
    })

    if (!testimonial) return { success: false, error: 'Testimonial not found.' }

    await prisma.testimonial.delete({ where: { id } })

    await logAdminActivity({
      adminId: session.user.id,
      action: 'DELETE',
      entityType: 'Testimonial',
      entityId: id,
      description: `Deleted testimonial from “${testimonial.customerName}”.`,
    })

    revalidateTestimonials()
    return { success: true }
  } catch (error) {
    return actionError(error, 'Unable to delete testimonial.')
  }
}
