import { ShortyErrorType } from '../types.js'

// --- Generic errors
export const NOT_FOUND = {
  type: ShortyErrorType.GENERIC,
  message: 'Not Found'
}

export const FORBIDDEN = {
  type: ShortyErrorType.GENERIC,
  message: 'Forbidden'
}

// --- Validation errors
export const ALIAS_IN_USE = {
  type: ShortyErrorType.VALIDATION,
  errors: [{
    path: 'alias',
    message: 'Alias already in use'
  }]
}

export const ALIAS_RESERVED = {
  type: ShortyErrorType.VALIDATION,
  errors: [{
    path: 'alias',
    message: 'Alias is reserved'
  }]
}

export const BAD_REQUEST = (errors) => ({
  type: ShortyErrorType.VALIDATION,
  errors
})

export const UNAUTHORIZED = {
  type: ShortyErrorType.VALIDATION,
  errors: [{
    path: 'token',
    message: 'Wrong token'
  }]
}
