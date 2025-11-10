import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { handleApiError, createApiResponse } from '@/lib/error-handler'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // For now, return basic user info
    // In a real app, you'd have a UserSettings model
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        createdAt: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const settings = {
      name: user.name || '',
      email: user.email,
      avatarUrl: user.avatarUrl,
      isPublic: true, // Default to public for demo
      defaultExportFormat: 'pdf' as const
    }

    logger.info('User settings fetched', { userId: session.user.id })

    return createApiResponse({ settings })
  } catch (error) {
    logger.error('Failed to fetch user settings', error)
    return handleApiError(error)
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, isPublic, defaultExportFormat } = body

    // Update user profile
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name || null,
        email: email
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        updatedAt: true
      }
    })

    const settings = {
      name: updatedUser.name || '',
      email: updatedUser.email,
      avatarUrl: updatedUser.avatarUrl,
      isPublic: isPublic ?? true,
      defaultExportFormat: defaultExportFormat || 'pdf'
    }

    logger.info('User settings updated', { userId: session.user.id })

    return createApiResponse({
      settings,
      message: 'Settings updated successfully'
    })
  } catch (error) {
    logger.error('Failed to update user settings', error)
    return handleApiError(error)
  }
}
