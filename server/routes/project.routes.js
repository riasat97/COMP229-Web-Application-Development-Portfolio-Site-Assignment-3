import express from 'express'
import { requireAdmin, requireSignin } from '../controllers/auth.controller.js'
import projectController from '../controllers/project.controller.js'

const router = express.Router()
const path = '/api/projects'

router.get(`${path}/slug/:slug`, projectController.readBySlug)
router.route(path)
  .get(projectController.list)
  .post(requireSignin, requireAdmin, projectController.create)
  .delete(requireSignin, requireAdmin, projectController.removeAll)

router.route(`${path}/:id`)
  .get(projectController.read)
  .put(requireSignin, requireAdmin, projectController.update)
  .delete(requireSignin, requireAdmin, projectController.remove)

export default router
