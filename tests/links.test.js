import test from 'node:test'
import assert from 'node:assert/strict'
import { validateLink, partialValidateLink } from '../src/schemas/links.js'

test('acepta un enlace HTTP o HTTPS válido', async () => {
  const result = await validateLink({ alias: 'Ejemplo1', url: 'https://example.com/ruta' })
  assert.equal(result.success, true)
  assert.equal(result.data.alias, 'ejemplo1')
})

test('rechaza alias con menos de tres caracteres', async () => {
  const result = await validateLink({ alias: 'ab', url: 'https://example.com' })
  assert.equal(result.success, false)
})

test('permite validar parcialmente un enlace', async () => {
  const result = await partialValidateLink({ alias: 'NuevoAlias' })
  assert.equal(result.success, true)
  assert.equal(result.data.alias, 'nuevoalias')
})
