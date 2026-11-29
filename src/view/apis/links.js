export const getLinks = async () => {
  const response = await fetch('/all')
  const data = await response.json()
  return data
}

export const checkToken = async (token) => {
  const response = await fetch('/pass', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ token })
  })
  return response.ok
}

export const createLink = async (link, token) => {
  const response = await fetch('/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ ...link, token })
  })
  const res = await response.json()
  return response.ok
    ? { ok: true, data: res }
    : { ok: false, error: res }
}

export const deleteLink = async (id, token) => {
  const response = await fetch(`/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ token })
  })
  const res = await response.json()
  return response.ok
    ? { ok: true, data: res }
    : { ok: false, error: res }
}

export const updateLink = async (id, link, token) => {
  const response = await fetch(`/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ ...link, token })
  })
  const res = await response.json()
  return response.ok
    ? { ok: true, data: res }
    : { ok: false, error: res }
}
