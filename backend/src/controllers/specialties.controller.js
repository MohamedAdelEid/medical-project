import { Specialty } from '../models/Specialty.js'
import { success, error } from '../utils/response.js'

export async function getAll(req, res) {
  const list = await Specialty.find().sort({ name: 1 }).lean()
  return success(res, list)
}

export async function create(req, res) {
  const exists = await Specialty.findOne({ name: req.body.name })
  if (exists) return error(res, 'التخصص موجود مسبقاً', 400)
  const doc = await Specialty.create(req.body)
  return success(res, doc, 'تم الإضافة', 201)
}

export async function update(req, res) {
  const doc = await Specialty.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!doc) return error(res, 'التخصص غير موجود', 404)
  return success(res, doc)
}

export async function remove(req, res) {
  const doc = await Specialty.findByIdAndDelete(req.params.id)
  if (!doc) return error(res, 'التخصص غير موجود', 404)
  return success(res, null, 'تم الحذف')
}
