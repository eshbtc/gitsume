import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import puppeteer from 'puppeteer'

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
      // Generate modern, artistic HTML resume
      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>${session.user.name || 'Professional'} Resume</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Inter', sans-serif;
              line-height: 1.6;
              color: #1a1a1a;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              min-height: 100vh;
              padding: 40px;
            }
            .resume-container {
              max-width: 800px;
              margin: 0 auto;
              background: white;
              border-radius: 20px;
              box-shadow: 0 20px 40px rgba(0,0,0,0.1);
              overflow: hidden;
            }
            .header {
              background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
              color: white;
              padding: 60px 40px;
              text-align: center;
              position: relative;
            }
            .header::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="75" cy="75" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="50" cy="10" r="0.5" fill="rgba(255,255,255,0.2)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
              opacity: 0.3;
            }
            .header-content { position: relative; z-index: 1; }
            .name {
              font-size: 3rem;
              font-weight: 700;
              margin-bottom: 10px;
              text-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .title {
              font-size: 1.2rem;
              opacity: 0.9;
              font-weight: 300;
              letter-spacing: 2px;
            }
            .content {
              padding: 50px 40px;
            }
            .section {
              margin-bottom: 40px;
              position: relative;
            }
            .section::before {
              content: '';
              position: absolute;
              left: 0;
              top: 0;
              width: 4px;
              height: 100%;
              background: linear-gradient(to bottom, #6366f1, #8b5cf6);
              border-radius: 2px;
            }
            .section-content {
              margin-left: 25px;
            }
            .section-title {
              font-size: 1.5rem;
              font-weight: 600;
              color: #6366f1;
              margin-bottom: 20px;
              text-transform: uppercase;
              letter-spacing: 1px;
              position: relative;
            }
            .section-title::after {
              content: '';
              position: absolute;
              bottom: -5px;
              left: 0;
              width: 30px;
              height: 2px;
              background: linear-gradient(to right, #6366f1, #8b5cf6);
            }
            .bullet-item {
              margin-bottom: 15px;
              padding: 15px;
              background: #f8fafc;
              border-radius: 10px;
              border-left: 4px solid #6366f1;
              transition: transform 0.2s ease;
              position: relative;
            }
            .bullet-item:hover {
              transform: translateX(5px);
            }
            .bullet-content {
              font-size: 0.95rem;
              color: #374151;
              line-height: 1.6;
            }
            .bullet-icon {
              position: absolute;
              left: -12px;
              top: 18px;
              width: 20px;
              height: 20px;
              background: #6366f1;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 12px;
              font-weight: bold;
            }
            .skills-section {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
              gap: 15px;
              margin-top: 20px;
            }
            .skill-tag {
              background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
              color: #374151;
              padding: 8px 15px;
              border-radius: 20px;
              font-size: 0.85rem;
              text-align: center;
              border: 1px solid #d1d5db;
            }
            @media print {
              body { background: white; padding: 0; }
              .resume-container { box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="resume-container">
            <header class="header">
              <div class="header-content">
                <h1 class="name">${session.user.name || 'Professional'}</h1>
                <p class="title">Software Developer & Open Source Contributor</p>
              </div>
            </header>

            <div class="content">
      `

      // Group bullets by category
      const categories = bullets.reduce((acc: Record<string, any[]>, bullet: any) => {
        if (!acc[bullet.category]) acc[bullet.category] = []
        acc[bullet.category].push(bullet)
        return acc
      }, {} as Record<string, any[]>)

      // Define icons for different categories
      const categoryIcons: Record<string, string> = {
        development: '🚀',
        leadership: '👑',
        collaboration: '🤝',
        innovation: '💡',
        default: '⭐'
      }

      for (const [cat, catBullets] of Object.entries(categories)) {
        const icon = categoryIcons[cat] || categoryIcons.default
        const title = cat.charAt(0).toUpperCase() + cat.slice(1)

        html += `
          <section class="section">
            <div class="section-content">
              <h2 class="section-title">${icon} ${title}</h2>
              ${catBullets.map((bullet: any, index: number) => `
                <div class="bullet-item">
                  <div class="bullet-icon">${index + 1}</div>
                  <div class="bullet-content">${bullet.content}</div>
                </div>
              `).join('')}
            </div>
          </section>
        `
      }

      // Add skills section if we have repos
      const skills = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Git', 'Open Source']
      html += `
          <section class="section">
            <div class="section-content">
              <h2 class="section-title">🛠️ Technical Skills</h2>
              <div class="skills-section">
                ${skills.map(skill => `<div class="skill-tag">${skill}</div>`).join('')}
              </div>
            </div>
          </section>
        `

      html += `
            </div>
          </div>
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
