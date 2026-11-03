import express from 'express'
import projectController from '../controllers/project.controller.js'

const router = express.Router()
const path = '/api/projects'

router.get(`${path}/slug/:slug`, projectController.readBySlug)
router.route(path)
  .get(projectController.list)
  .post(projectController.create)
  .delete(projectController.removeAll)

router.route(`${path}/:id`)
  .get(projectController.read)
  .put(projectController.update)
  .delete(projectController.remove)

export default router
