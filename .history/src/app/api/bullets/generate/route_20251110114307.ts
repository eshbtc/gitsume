import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../auth/[...nextauth]/route'
import { PrismaClient } from '@prisma/client'
import OpenAI from 'openai'

const prisma = new PrismaClient()
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { repoIds } = await request.json()

    if (!repoIds || !Array.isArray(repoIds)) {
      return NextResponse.json({ error: 'repoIds array required' }, { status: 400 })
    }

    // Get contributions for selected repos
    const contributions = await prisma.contribution.findMany({
      where: {
        userId: session.user.id,
        repoId: { in: repoIds }
      },
      include: {
        repo: true
      }
    })

    // Generate bullets using rule-based approach with optional LLM enhancement
    const bullets = []

    // Group contributions by type
    const prs = contributions.filter((c: any) => c.type === 'pr')
    const issues = contributions.filter((c: any) => c.type === 'issue')

    // Generate PR bullets
    for (const pr of prs.slice(0, 10)) { // Limit for demo
      const bulletId = `pr-${pr.id}`
      const bulletText = `Developed and merged pull request "${pr.title}" in ${pr.repo.name}`

      const bullet = await prisma.bullet.upsert({
        where: {
          id: bulletId
        },
        update: {
          content: bulletText,
          category: 'development'
        },
        create: {
          id: bulletId,
          content: bulletText,
          category: 'development',
          userId: session.user.id,
          repoId: pr.repoId
        }
      })
      bullets.push(bullet)
    }

    // Generate leadership bullets for repos with high contribution count
    const repoContributions = contributions.reduce((acc: Record<string, number>, c: any) => {
      acc[c.repoId] = (acc[c.repoId] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    for (const [repoId, count] of Object.entries(repoContributions)) {
      if ((count as number) > 5) {
        const repo = contributions.find((c: any) => c.repoId === repoId)?.repo
        if (repo) {
          const bulletId = `leadership-${repoId}`
          const bulletText = `Led development on ${repo.name} with ${count} contributions`

          const bullet = await prisma.bullet.upsert({
            where: {
              id: bulletId
            },
            update: {
              content: bulletText,
              category: 'leadership'
            },
            create: {
              id: bulletId,
              content: bulletText,
              category: 'leadership',
              userId: session.user.id,
              repoId: repoId
            }
          })
          bullets.push(bullet)
        }
      }
    }

    // Optional: Use OpenAI to enhance bullets
    if (process.env.OPENAI_API_KEY) {
      for (const bullet of bullets.slice(0, 3)) { // Limit API calls for demo
        try {
          const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: 'You are a professional resume writer. Enhance this bullet point to be more impactful and professional.'
              },
              {
                role: 'user',
                content: bullet.content
              }
            ],
            max_tokens: 100
          })

          const enhancedContent = completion.choices[0]?.message?.content?.trim()
          if (enhancedContent) {
            await prisma.bullet.update({
              where: { id: bullet.id },
              data: { content: enhancedContent }
            })
            bullet.content = enhancedContent
          }
        } catch (error) {
          console.log('OpenAI enhancement failed, using original bullet')
        }
      }
    }

    return NextResponse.json({ bullets })
  } catch (error) {
    console.error('Bullet generation error:', error)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}
