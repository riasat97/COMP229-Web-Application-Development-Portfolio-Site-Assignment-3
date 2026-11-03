import express from 'express'
import qualificationController from '../controllers/qualification.controller.js'

const router = express.Router()
const path = '/api/qualifications'

router.route(path)
  .get(qualificationController.list)
  .post(qualificationController.create)
  .delete(qualificationController.removeAll)

router.route(`${path}/:id`)
  .get(qualificationController.read)
  .put(qualificationController.update)
  .delete(qualificationController.remove)

export default router
