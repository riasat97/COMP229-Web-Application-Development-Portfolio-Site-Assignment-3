import express from 'express'
import contactController from '../controllers/contact.controller.js'

const router = express.Router()
const path = '/api/contacts'

router.route(path)
  .get(contactController.list)
  .post(contactController.create)
  .delete(contactController.removeAll)

router.route(`${path}/:id`)
  .get(contactController.read)
  .put(contactController.update)
  .delete(contactController.remove)

export default router
