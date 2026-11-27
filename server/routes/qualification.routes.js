import express from 'express'
import { requireAdmin, requireSignin } from '../controllers/auth.controller.js'
import qualificationController from '../controllers/qualification.controller.js'

const router = express.Router()
const path = '/api/qualifications'

router.route(path)
  .get(qualificationController.list)
  .post(requireSignin, requireAdmin, qualificationController.create)
  .delete(requireSignin, requireAdmin, qualificationController.removeAll)

router.route(`${path}/:id`)
  .get(qualificationController.read)
  .put(requireSignin, requireAdmin, qualificationController.update)
  .delete(requireSignin, requireAdmin, qualificationController.remove)

export default router
