import express from 'express'
import { requireAdmin, requireSignin } from '../controllers/auth.controller.js'
import contactController from '../controllers/contact.controller.js'

const router = express.Router()
const path = '/api/contacts'

router.post(`${path}/message`, contactController.create)

router.route(path)
  .get(contactController.list)
  .post(requireSignin, requireAdmin, contactController.create)
  .delete(requireSignin, requireAdmin, contactController.removeAll)

router.route(`${path}/:id`)
  .get(contactController.read)
  .put(requireSignin, requireAdmin, contactController.update)
  .delete(requireSignin, requireAdmin, contactController.remove)

export default router
