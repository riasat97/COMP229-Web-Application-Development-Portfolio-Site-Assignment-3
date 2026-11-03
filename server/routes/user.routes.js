import express from 'express'
import { hasAuthorization, requireSignin } from '../controllers/auth.controller.js'
import userController from '../controllers/user.controller.js'

const router = express.Router()
const path = '/api/users'

router.post(path, userController.create)
router.get(path, requireSignin, userController.list)
router.delete(path, requireSignin, userController.removeAll)

router.param('userId', userController.userById)
router.route(`${path}/:userId`)
  .get(requireSignin, hasAuthorization, userController.read)
  .put(requireSignin, hasAuthorization, userController.update)
  .delete(requireSignin, hasAuthorization, userController.remove)

export default router
