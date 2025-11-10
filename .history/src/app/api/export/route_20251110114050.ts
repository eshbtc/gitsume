import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]/route'
import { PrismaClient } from '@prisma/client'
import puppeteer from 'puppeteer'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'markdown'
    const category = searchParams.get('category')

    // Get user's bullets
    const bullets = await prisma.bullet.findMany({
      where: {
        userId: session.user.id,
        isPublic: true,
        ...(category && { category })
      },
      include: {
        repo: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    if (format === 'json') {
      return NextResponse.json({
        user: session.user,
        bullets: bullets.map((b: any) => ({
          content: b.content,
          category: b.category,
          repo: b.repo?.name,
          createdAt: b.createdAt
        }))
      })
    }

    // Generate Markdown resume
    let markdown = `# ${session.user.name || 'Professional'} Resume\n\n`

    // Group bullets by category
    const categories = bullets.reduce((acc: Record<string, any[]>, bullet: any) => {
      if (!acc[bullet.category]) acc[bullet.category] = []
      acc[bullet.category].push(bullet)
      return acc
    }, {} as Record<string, any[]>)

    for (const [cat, catBullets] of Object.entries(categories)) {
      markdown += `## ${cat.charAt(0).toUpperCase() + cat.slice(1)}\n\n`
      for (const bullet of (catBullets as any[])) {
        markdown += `- ${bullet.content}\n`
      }
      markdown += '\n'
    }

    return new NextResponse(markdown, {
      headers: {
        'Content-Type': 'text/markdown',
        'Content-Disposition': `attachment; filename="resume.md"`
      }
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}
