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

    if (format === 'pdf') {
      // Generate HTML for PDF
      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>${session.user.name || 'Professional'} Resume</title>
          <style>
            body { font-family: 'Helvetica', sans-serif; margin: 40px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            h2 { color: #666; margin-top: 30px; }
            .bullet { margin: 10px 0; line-height: 1.5; }
            .category { margin-top: 20px; }
          </style>
        </head>
        <body>
          <h1>${session.user.name || 'Professional'} Resume</h1>
      `

      // Group bullets by category
      const categories = bullets.reduce((acc: Record<string, any[]>, bullet: any) => {
        if (!acc[bullet.category]) acc[bullet.category] = []
        acc[bullet.category].push(bullet)
        return acc
      }, {} as Record<string, any[]>)

      for (const [cat, catBullets] of Object.entries(categories)) {
        html += `<h2>${cat.charAt(0).toUpperCase() + cat.slice(1)}</h2>`
        for (const bullet of (catBullets as any[])) {
          html += `<div class="bullet">• ${bullet.content}</div>`
        }
      }

      html += `
        </body>
        </html>
      `

      // Generate PDF
      const browser = await puppeteer.launch()
      const page = await browser.newPage()
      await page.setContent(html)
      const pdfBuffer = await page.pdf({ format: 'A4', margin: { top: '1in', right: '1in', bottom: '1in', left: '1in' } })
      await browser.close()

      return new NextResponse(Buffer.from(pdfBuffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="resume.pdf"`
        }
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
