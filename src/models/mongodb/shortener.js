import mongoose from 'mongoose'
import { Link } from './models.js'
import { MONGO_CONNECT_URI } from '../../utils/consts.js'

try {
  await mongoose.connect(MONGO_CONNECT_URI ?? '')
} catch (error) {
  console.error(error)
  process.exit(1)
}

export class ShortenerModel {
  async getUrl (alias) {
    const link = await Link.findOne({ alias })
    if (link === null) return
    link.clicks++
    await link.save()
    return link.url
  }

  async getLink (id) {
    if (!mongoose.isValidObjectId(id)) return
    const link = await Link.findById(id)
    if (link === null) return
    return link
  }

  async getLinks () {
    const links = await Link.find()
    return links
  }

  async getAliases () {
    const links = await Link.find()
    return links.map(link => link.alias)
  }

  async createLink (link) {
    const newLink = new Link(link)
    await newLink.save()
    return newLink
  }

  async deleteLink (id) {
    if (!mongoose.isValidObjectId(id)) return
    const link = await Link.findByIdAndDelete(id)
    if (link === null) return
    return link
  }

  async updateLink (id, link) {
    if (!mongoose.isValidObjectId(id)) return
    const result = await Link.findByIdAndUpdate(id, link, { new: true })
    if (result === null) return
    return result
  }

  async getClicks (id) {
    if (!mongoose.isValidObjectId(id)) return
    return (await Link.findById(id))?.clicks
  }
}

process.on('SIGINT', () => {
  mongoose.disconnect()
})

process.on('SIGTERM', () => {
  mongoose.disconnect()
})
