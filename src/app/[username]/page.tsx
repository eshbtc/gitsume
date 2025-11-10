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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-4000"></div>
      </div>

      {/* Hero Section */}
      <div className="relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="mb-12">
              {/* Avatar with glow effect */}
              <div className="relative inline-block mb-8">
                {user.avatarUrl ? (
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full blur-lg opacity-75 animate-pulse"></div>
                    <img
                      src={user.avatarUrl}
                      alt={user.name || username}
                      className="relative w-40 h-40 rounded-full border-4 border-white/20 shadow-2xl backdrop-blur-sm"
                    />
                  </div>
                ) : (
                  <div className="w-40 h-40 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-6xl font-bold text-white shadow-2xl">
                    {(user.name || username).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent mb-6 animate-fade-in">
                {user.name || username}
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 font-light tracking-wide mb-8">
                Full-Stack Developer & Open Source Contributor
              </p>

              {/* Animated typing effect */}
              <div className="text-lg text-purple-300 font-mono mb-12">
                <span className="animate-pulse">▊</span> Crafting digital experiences with code
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              <div className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-lg opacity-25 group-hover:opacity-40 transition-opacity"></div>
                <div className="relative bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center hover:scale-105 transition-transform">
                  <div className="text-5xl font-bold text-white mb-2">{user.repos.length}</div>
                  <div className="text-blue-200 font-medium">Open Source Projects</div>
                  <div className="text-blue-300/60 text-sm mt-1">Contributions to the community</div>
                </div>
              </div>

              <div className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-lg opacity-25 group-hover:opacity-40 transition-opacity"></div>
                <div className="relative bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center hover:scale-105 transition-transform">
                  <div className="text-5xl font-bold text-white mb-2">{user.bullets.length}</div>
                  <div className="text-purple-200 font-medium">Professional Achievements</div>
                  <div className="text-purple-300/60 text-sm mt-1">Career highlights & impact</div>
                </div>
              </div>

              <div className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-red-600 rounded-2xl blur-lg opacity-25 group-hover:opacity-40 transition-opacity"></div>
                <div className="relative bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 text-center hover:scale-105 transition-transform">
                  <div className="text-5xl font-bold text-white mb-2">
                    {user.repos.reduce((sum: number, repo: any) => sum + repo.stars, 0)}
                  </div>
                  <div className="text-pink-200 font-medium">GitHub Stars</div>
                  <div className="text-pink-300/60 text-sm mt-1">Community recognition</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Section */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Featured Projects</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              A showcase of innovative solutions and creative implementations
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {user.repos.slice(0, 6).map((repo: any, index: number) => (
              <div
                key={repo.id}
                className="group relative bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                      {repo.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex items-center text-yellow-400">
                      <span className="text-lg">⭐</span>
                      <span className="ml-1 text-white font-medium">{repo.stars}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-purple-300 transition-colors">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {repo.name}
                    </a>
                  </h3>

                  <p className="text-gray-300 mb-4 line-clamp-3 leading-relaxed">
                    {repo.description || 'An exciting project showcasing technical expertise and innovative solutions.'}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-400">
                      <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-blue-500 rounded-full mr-2"></div>
                      {repo.language || 'Multiple Languages'}
                    </div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide">
                      {repo.isPrivate ? 'Private' : 'Public'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Experience Section */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Professional Journey</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Key achievements and contributions that define my career path
            </p>
          </div>

          <div className="space-y-8">
            {(() => {
              const categories: { [key: string]: any[] } = {}
              user.bullets.forEach((bullet: any) => {
                if (!categories[bullet.category]) categories[bullet.category] = []
                categories[bullet.category].push(bullet)
              })
              return Object.entries(categories).slice(0, 3).map(([category, categoryBullets], categoryIndex) => (
                <div
                  key={category}
                  className="relative bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300"
                  style={{ animationDelay: `${categoryIndex * 200}ms` }}
                >
                  {/* Category header with icon */}
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center text-white text-xl mr-4">
                      {category === 'development' ? '🚀' :
                       category === 'leadership' ? '👑' :
                       category === 'collaboration' ? '🤝' : '⭐'}
                    </div>
                    <h3 className="text-2xl font-bold text-white capitalize">{category}</h3>
                  </div>

                  {/* Achievement cards */}
                  <div className="grid gap-4">
                    {categoryBullets.slice(0, 3).map((bullet: any, bulletIndex: number) => (
                      <div
                        key={bullet.id}
                        className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-200 hover:scale-102"
                        style={{ animationDelay: `${(categoryIndex * 200) + (bulletIndex * 100)}ms` }}
                      >
                        <div className="flex items-start">
                          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm mr-4 mt-1 flex-shrink-0">
                            {bulletIndex + 1}
                          </div>
                          <p className="text-gray-200 leading-relaxed">{bullet.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            })()}
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center">
          <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 backdrop-blur-lg border border-white/20 rounded-3xl p-12">
            <h2 className="text-4xl font-bold text-white mb-4">Let's Build Something Amazing</h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              I'm always excited to collaborate on innovative projects and contribute to meaningful solutions.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                View GitHub Profile
              </a>

              <Link
                href="/"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-500 hover:to-blue-500 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Create Your Resume
              </Link>
            </div>
          </div>
        </section>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .hover\\:scale-102:hover {
          transform: scale(1.02);
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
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
