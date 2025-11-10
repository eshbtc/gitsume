import { notFound } from 'next/navigation'
import Link from 'next/link'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface PageProps {
  params: {
    username: string
  }
}

export default async function UserPortfolio({ params }: PageProps) {
  const { username } = params

  // Find user by GitHub username
  const user = await prisma.user.findFirst({
    where: {
      name: {
        equals: username,
        mode: 'insensitive'
      }
    },
    include: {
      repos: {
        where: { isPrivate: false },
        orderBy: { stars: 'desc' },
        take: 6
      },
      bullets: {
        where: { isPublic: true },
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    }
  })

  if (!user) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="mb-8">
              {user.avatarUrl && (
                <img
                  src={user.avatarUrl}
                  alt={user.name || username}
                  className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-white shadow-lg"
                />
              )}
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                {user.name || username}
              </h1>
              <p className="text-xl text-gray-600">Software Developer</p>
            </div>

            {/* Key Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 rounded-lg p-6">
                <div className="text-3xl font-bold text-blue-600">{user.repos.length}</div>
                <div className="text-sm text-blue-800">Public Repositories</div>
              </div>
              <div className="bg-green-50 rounded-lg p-6">
                <div className="text-3xl font-bold text-green-600">{user.bullets.length}</div>
                <div className="text-sm text-green-800">Professional Achievements</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-6">
                <div className="text-3xl font-bold text-purple-600">
                  {user.repos.reduce((sum: number, repo: any) => sum + repo.stars, 0)}
                </div>
                <div className="text-sm text-purple-800">Total Stars</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Projects */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Featured Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {user.repos.map((repo: any) => (
              <div key={repo.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600"
                  >
                    {repo.name}
                  </a>
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3">{repo.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className="flex items-center">
                    <span className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></span>
                    {repo.language || 'Unknown'}
                  </span>
                  <span>⭐ {repo.stars}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Professional Experience */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Professional Experience</h2>
          <div className="space-y-6">
            {(() => {
              const categories: { [key: string]: any[] } = {}
              user.bullets.forEach((bullet: any) => {
                if (!categories[bullet.category]) categories[bullet.category] = []
                categories[bullet.category].push(bullet)
              })
              return Object.entries(categories).map(([category, categoryBullets]) => (
                <div key={category} className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 capitalize">
                    {category}
                  </h3>
                  <ul className="space-y-3">
                    {categoryBullets.map((bullet: any) => (
                      <li key={bullet.id} className="flex items-start">
                        <span className="text-blue-500 mr-3 mt-1">•</span>
                        <span className="text-gray-700">{bullet.content}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            })()}
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to collaborate?</h2>
          <p className="text-gray-600 mb-6">
            Check out my work on GitHub or get in touch to discuss opportunities.
          </p>
          <div className="flex justify-center gap-4">
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors"
            >
              View on GitHub
            </a>
            <Link
              href="/"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Your Own Resume
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: PageProps) {
  const { username } = params

  const user = await prisma.user.findFirst({
    where: {
      name: {
        equals: username,
        mode: 'insensitive'
      }
    }
  })

  if (!user) {
    return {
      title: 'User Not Found'
    }
  }

  return {
    title: `${user.name || username} - Portfolio`,
    description: `Professional portfolio of ${user.name || username}, showcasing GitHub projects and achievements.`,
    openGraph: {
      title: `${user.name || username} - Portfolio`,
      description: `Professional portfolio of ${user.name || username}`,
      images: user.avatarUrl ? [user.avatarUrl] : []
    }
  }
}
