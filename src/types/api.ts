// Database model types (simplified for now)
export interface User {
  id: string
  email: string
  name: string | null
  githubId: string
  avatarUrl: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Repo {
  id: string
  githubId: number
  name: string
  fullName: string
  description: string | null
  url: string
  isPrivate: boolean
  isFork: boolean
  language: string | null
  stars: number
  forks: number
  createdAt: Date
  updatedAt: Date
  syncedAt: Date | null
  userId: string
}

export interface Contribution {
  id: string
  type: string
  title: string | null
  url: string
  createdAt: Date
  mergedAt: Date | null
  closedAt: Date | null
  userId: string
  repoId: string
}

export interface Bullet {
  id: string
  content: string
  category: string
  isPublic: boolean
  isGenerated: boolean
  createdAt: Date
  updatedAt: Date
  userId: string
  repoId: string | null
}

// Database types with relations
export type RepoWithContributions = Repo & {
  contributions: Contribution[]
  bullets: Bullet[]
}

export type UserWithRelations = User & {
  repos: Repo[]
  contributions: Contribution[]
  bullets: Bullet[]
}

// API Response types
export interface ApiResponse<T = any> {
  success?: boolean
  data?: T
  error?: string
  message?: string
}

export interface SyncResponse {
  reposSynced: number
  contributionsSynced: number
}

export interface GenerateResponse {
  bullets: Bullet[]
  generated: number
  enhanced: number
}

export interface ExportResponse {
  format: 'pdf' | 'markdown' | 'json'
  url?: string
  content?: string
}

// Form types
export interface GenerateBulletsRequest {
  repoIds: string[]
  enhance?: boolean
}

export interface ExportRequest {
  format: 'pdf' | 'markdown' | 'json'
  category?: string
}

// GitHub API types (simplified)
export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  private: boolean
  fork: boolean
  language: string | null
  stargazers_count: number
  forks_count: number
  created_at: string
  updated_at: string
}

export interface GitHubPR {
  id: number
  title: string
  html_url: string
  state: string
  created_at: string
  merged_at: string | null
  closed_at: string | null
  user: {
    id: number
    login: string
  } | null
}

// Error types
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Validation types
export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult {
  success: boolean
  errors: ValidationError[]
  data?: any
}
