import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { Octokit } from '@octokit/rest'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session.accessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const octokit = new Octokit({ auth: session.accessToken })

    // Sync repositories
    const repos = await octokit.repos.listForAuthenticatedUser({
      type: 'all',
      sort: 'updated',
      per_page: 100
    })

    for (const repo of repos.data) {
      await prisma.repo.upsert({
        where: {
          userId_githubId: {
            userId: session.user.id,
            githubId: repo.id
          }
        },
        update: {
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description,
          url: repo.html_url,
          isPrivate: repo.private,
          isFork: repo.fork,
          language: repo.language,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          updatedAt: repo.updated_at ? new Date(repo.updated_at) : new Date(),
          syncedAt: new Date()
        },
        create: {
          githubId: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description,
          url: repo.html_url,
          isPrivate: repo.private,
          isFork: repo.fork,
          language: repo.language,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          createdAt: repo.created_at ? new Date(repo.created_at) : new Date(),
          updatedAt: repo.updated_at ? new Date(repo.updated_at) : new Date(),
          syncedAt: new Date(),
          userId: session.user.id
        }
      })
    }

    // Sync pull requests
    for (const repo of repos.data.slice(0, 10)) { // Limit to first 10 repos for demo
      try {
        const prs = await octokit.pulls.list({
          owner: repo.owner.login,
          repo: repo.name,
          state: 'all',
          per_page: 50
        })

        for (const pr of prs.data) {
          if (pr.user?.id.toString() === session.githubId) {
            await prisma.contribution.upsert({
              where: {
                userId_type_url: {
                  userId: session.user.id,
                  type: 'pr',
                  url: pr.html_url
                }
              },
              update: {
                title: pr.title,
                mergedAt: pr.merged_at ? new Date(pr.merged_at) : null,
                closedAt: pr.closed_at ? new Date(pr.closed_at) : null
              },
              create: {
                type: 'pr',
                title: pr.title,
                url: pr.html_url,
                createdAt: new Date(pr.created_at),
                mergedAt: pr.merged_at ? new Date(pr.merged_at) : null,
                closedAt: pr.closed_at ? new Date(pr.closed_at) : null,
                userId: session.user.id,
                repoId: (await prisma.repo.findUnique({
                  where: {
                    userId_githubId: {
                      userId: session.user.id,
                      githubId: repo.id
                    }
                  }
                }))!.id
              }
            })
          }
        }
      } catch (error) {
        console.log(`Could not sync PRs for ${repo.full_name}`)
      }
    }

    return NextResponse.json({ success: true, reposSynced: repos.data.length })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 })
  }
}
