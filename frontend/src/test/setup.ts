import '@testing-library/jest-dom'
import { beforeAll, afterEach, afterAll, vi } from 'vitest'
import { server } from './mocks/server'

// Mock IntersectionObserver - required for framer-motion's useInView
global.IntersectionObserver = class IntersectionObserver {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(_callback: IntersectionObserverCallback, _options?: IntersectionObserverInit) {
    this.observe = vi.fn()
    this.disconnect = vi.fn()
    this.unobserve = vi.fn()
  }
  
  observe = vi.fn()
  disconnect = vi.fn()
  unobserve = vi.fn()
  root = null
  rootMargin = ''
  thresholds = []
  takeRecords = vi.fn(() => [])
}

// Mock ResizeObserver if needed
global.ResizeObserver = class ResizeObserver {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(_callback: ResizeObserverCallback) {
    this.observe = vi.fn()
    this.disconnect = vi.fn()
    this.unobserve = vi.fn()
  }
  
  observe = vi.fn()
  disconnect = vi.fn()
  unobserve = vi.fn()
}

// Mock CSS custom properties to prevent color parsing errors
Object.defineProperty(window, 'getComputedStyle', {
  value: () => ({
    getPropertyValue: (prop: string) => {
      // Return valid CSS values for common CSS custom properties
      if (prop === '--primary') return '#3B82F6'
      if (prop === '--secondary') return '#10B981'
      if (prop === '--accent') return '#F59E0B'
      if (prop === '--background') return '#FFFFFF'
      if (prop === '--surface') return '#F8FAFC'
      if (prop === '--text') return '#1F2937'
      if (prop === '--border') return '#E5E7EB'
      return ''
    }
  })
})

// Polyfill for Response.clone if not available (fixes MSW issues)
if (typeof global.Response !== 'undefined' && !global.Response.prototype.clone) {
  global.Response.prototype.clone = function() {
    return new Response(this.body, {
      status: this.status,
      statusText: this.statusText,
      headers: this.headers
    })
  }
}

// Ensure fetch is available globally for MSW
if (typeof global.fetch === 'undefined') {
  global.fetch = fetch
}

// Ensure environment variables are properly set for tests
Object.defineProperty(import.meta, 'env', {
  value: {
    VITE_API_URL: 'http://localhost:8080/api',
    DEV: false,
    PROD: false,
    SSR: false,
    MODE: 'test'
  },
  writable: true,
})

// Create a proper localStorage mock
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: (key: string) => {
      return store[key] || null
    },
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

// Mock localStorage
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

let mswStarted = false

// Setup MSW
beforeAll(async () => {
  console.log('🔧 Setting up MSW server...')
  console.log('Environment:', {
    NODE_ENV: process.env.NODE_ENV,
    CI: process.env.CI,
    VITEST: process.env.VITEST,
    VITE_API_URL: import.meta.env.VITE_API_URL
  })
  
  try {
    // Start MSW server with proper error handling
    server.listen({ 
      onUnhandledRequest: (req) => {
        const url = req.url
        const method = req.method
        const isApiRequest = url.includes('/api/')
        
        if (isApiRequest) {
          console.error('❌ MSW: Unhandled API request:', method, url)
          console.error('This API request was not intercepted by MSW')
          
          // In CI, be strict about unhandled API requests
          if (process.env.CI) {
            throw new Error(`Unhandled API request in CI: ${method} ${url}`)
          }
        } else {
          // Log but don't fail for non-API requests
          console.warn('⚠️ MSW: External request (allowed):', method, url)
        }
      }
    })
    
    mswStarted = true
    console.log('✅ MSW server started successfully')
    
  } catch (error) {
    console.error('❌ Failed to start MSW server:', error)
    mswStarted = false
    throw error
  }
})

afterEach(() => {
  if (mswStarted) {
    server.resetHandlers()
  }
  localStorage.clear()
})

afterAll(() => {
  if (mswStarted) {
    console.log('🛑 Stopping MSW server...')
    server.close()
  }
}) 