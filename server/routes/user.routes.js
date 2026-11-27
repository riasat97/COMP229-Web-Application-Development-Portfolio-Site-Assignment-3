import express from 'express'
import { hasAuthorization, requireAdmin, requireSignin } from '../controllers/auth.controller.js'
import userController from '../controllers/user.controller.js'

const router = express.Router()
const path = '/api/users'

router.post(path, userController.create)
router.get(path, requireSignin, userController.list)
router.delete(path, requireSignin, requireAdmin, userController.removeAll)

router.param('userId', userController.userById)
router.route(`${path}/:userId`)
  .get(requireSignin, hasAuthorization, userController.read)
  .put(requireSignin, requireAdmin, userController.update)
  .delete(requireSignin, requireAdmin, userController.remove)

export default router
