import { initializeApp } from 'firebase/app'
import {
  getDatabase,
  ref,
  get,
  set,
  push,
  update,
  remove,
  query,
  orderByChild,
  equalTo,
  limitToFirst,
  increment
} from 'firebase/database'
import { FIREBASE_CONFIG } from '../../utils/consts.js'

const app = initializeApp(FIREBASE_CONFIG)
const db = getDatabase(app)

const LINKS_PATH = 'links'

const isValidId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]+$/.test(id)

const linkRef = (id) => ref(db, `${LINKS_PATH}/${id}`)

const toLink = (snapshot) => ({ id: snapshot.key, ...snapshot.val() })

export class ShortenerModel {
  async getUrl (alias) {
    if (typeof alias !== 'string') return
    const snapshot = await get(
      query(ref(db, LINKS_PATH), orderByChild('alias'), equalTo(alias), limitToFirst(1))
    )
    if (!snapshot.exists()) return
    const [id, link] = Object.entries(snapshot.val())[0]
    await update(linkRef(id), { clicks: increment(1) })
    return link.url
  }

  async getLink (id) {
    if (!isValidId(id)) return
    const snapshot = await get(linkRef(id))
    if (!snapshot.exists()) return
    return toLink(snapshot)
  }

  async getLinks () {
    const snapshot = await get(ref(db, LINKS_PATH))
    if (!snapshot.exists()) return []
    return Object.entries(snapshot.val()).map(([id, link]) => ({ id, ...link }))
  }

  async getAliases () {
    const links = await this.getLinks()
    return links.map(link => link.alias)
  }

  async createLink (link) {
    const newRef = push(ref(db, LINKS_PATH))
    const data = { clicks: 0, ...link }
    await set(newRef, data)
    return { id: newRef.key, ...data }
  }

  async deleteLink (id) {
    if (!isValidId(id)) return
    const snapshot = await get(linkRef(id))
    if (!snapshot.exists()) return
    await remove(linkRef(id))
    return toLink(snapshot)
  }

  async updateLink (id, link) {
    if (!isValidId(id)) return
    const itemRef = linkRef(id)
    const current = await get(itemRef)
    if (!current.exists()) return
    await update(itemRef, link)
    return toLink(await get(itemRef))
  }

  async getClicks (id) {
    if (!isValidId(id)) return
    const snapshot = await get(ref(db, `${LINKS_PATH}/${id}/clicks`))
    return snapshot.exists() ? snapshot.val() : undefined
  }
}
