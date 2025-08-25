/// <reference types="react-scripts" />

declare namespace NodeJS {
  interface ProcessEnv {
    readonly NODE_ENV: 'development' | 'production' | 'test'
    readonly PUBLIC_URL: string
    readonly REACT_APP_API_URL?: string
    readonly REACT_APP_WS_URL?: string
    readonly REACT_APP_ENV?: string
    readonly REACT_APP_ENABLE_REAL_TIME?: string
    readonly REACT_APP_ENABLE_NOTIFICATIONS?: string
    readonly REACT_APP_ENABLE_ADVANCED_CHARTS?: string
    readonly REACT_APP_DEFAULT_CURRENCY?: string
    readonly REACT_APP_DEFAULT_REFRESH_INTERVAL?: string
    readonly REACT_APP_DEFAULT_THEME?: string
    readonly REACT_APP_DEBUG_MODE?: string
    readonly REACT_APP_LOG_LEVEL?: string
  }
}
