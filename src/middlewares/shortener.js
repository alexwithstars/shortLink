import { prettyZodError } from '../schemas/all.js'
import { validateLink, partialValidateLink } from '../schemas/links.js'
import { AUTH_TOKEN } from '../utils/consts.js'
import { UNAUTHORIZED, BAD_REQUEST } from '../utils/reponse.js'

// checks if the request body is valid and has the correct token
async function validateBody (req, res, next, validationFn) {
  const { token, ...link } = req.body ?? {}

  if (AUTH_TOKEN && token !== AUTH_TOKEN) {
    res.status(401).json(UNAUTHORIZED)
    return
  }
  const validation = await validationFn(link)
  if (!validation.success) {
    res.status(400).json(BAD_REQUEST(prettyZodError(validation.error)))
    return
  }
  req.body = validation.data
  next()
}

export const shortenerValidateBody = function (req, res, next) {
  validateBody(req, res, next, validateLink)
}

export const shortenerPartialValidateBody = function (req, res, next) {
  validateBody(req, res, next, partialValidateLink)
}
