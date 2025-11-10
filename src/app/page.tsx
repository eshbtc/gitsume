'use client'

import { useSession, signIn, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Repo {
  id: string
  name: string
  fullName: string
  description?: string
  language?: string
  stars: number
  isPrivate: boolean
}

interface Bullet {
  id: string
  content: string
  category: string
  isPublic: boolean
}

export default function Home() {
  const { data: session, status } = useSession()
  const [repos, setRepos] = useState<Repo[]>([])
  const [selectedRepos, setSelectedRepos] = useState<string[]>([])
  const [bullets, setBullets] = useState<Bullet[]>([])
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const fetchRepos = async () => {
    try {
      const response = await fetch('/api/repos')
      if (response.ok) {
        const data = await response.json()
        setRepos(data.repos || [])
      }
    } catch (error) {
      console.error('Failed to fetch repos:', error)
    }
  }

  useEffect(() => {
    if (session) {
      fetchRepos()
    }
  }, [session])

  const syncGitHub = async () => {
    setSyncing(true)
    try {
      const response = await fetch('/api/github/sync', { method: 'POST' })
      if (response.ok) {
        await fetchRepos()
      }
    } catch (error) {
      console.error('Sync failed:', error)
    }
    setSyncing(false)
  }

  const generateBullets = async () => {
    if (selectedRepos.length === 0) return

    setLoading(true)
    try {
      const response = await fetch('/api/bullets/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repoIds: selectedRepos })
      })

      if (response.ok) {
        const data = await response.json()
        setBullets(data.bullets || [])
      }
    } catch (error) {
      console.error('Generation failed:', error)
    }
    setLoading(false)
  }

  const exportResume = (format: 'pdf' | 'markdown' | 'json') => {
    window.open(`/api/export?format=${format}`, '_blank')
  }

  if (status === 'loading') {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">GitHub Resume Builder</h1>
          <p className="text-lg text-gray-600 mb-8">Generate professional resumes from your GitHub contributions</p>
          <button
            onClick={() => signIn('github')}
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors"
          >
            Sign in with GitHub
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">GitHub Resume Builder</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {session.user?.name}</span>
              <Link
                href="/settings"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Settings
              </Link>
              <button
                onClick={() => signOut()}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Repo Selection */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Select Repositories</h2>
              <button
                onClick={syncGitHub}
                disabled={syncing}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {syncing ? 'Syncing...' : 'Sync GitHub'}
              </button>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {repos.map((repo) => (
                <label key={repo.id} className="flex items-center space-x-3 p-3 border rounded hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={selectedRepos.includes(repo.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedRepos([...selectedRepos, repo.id])
                      } else {
                        setSelectedRepos(selectedRepos.filter(id => id !== repo.id))
                      }
                    }}
                    className="rounded"
                  />
                  <div className="flex-1">
                    <div className="font-medium">{repo.name}</div>
                    <div className="text-sm text-gray-500">{repo.description}</div>
                    <div className="text-xs text-gray-400">
                      {repo.language} • ⭐ {repo.stars} • {repo.isPrivate ? 'Private' : 'Public'}
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <button
              onClick={generateBullets}
              disabled={selectedRepos.length === 0 || loading}
              className="w-full mt-4 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Generating...' : `Generate Resume (${selectedRepos.length} repos)`}
            </button>
          </div>

          {/* Resume Preview */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Resume Preview</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => exportResume('pdf')}
                  disabled={bullets.length === 0}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 disabled:opacity-50"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => exportResume('markdown')}
                  disabled={bullets.length === 0}
                  className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 disabled:opacity-50"
                >
                  Export MD
                </button>
                <button
                  onClick={() => exportResume('json')}
                  disabled={bullets.length === 0}
                  className="bg-orange-600 text-white px-3 py-1 rounded text-sm hover:bg-orange-700 disabled:opacity-50"
                >
                  Export JSON
                </button>
              </div>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {bullets.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Select repositories and generate your resume</p>
              ) : (
                bullets.map((bullet) => (
                  <div key={bullet.id} className="border-l-4 border-blue-500 pl-4">
                    <div className="text-sm text-gray-500 mb-1 capitalize">{bullet.category}</div>
                    <div className="text-gray-900">{bullet.content}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
