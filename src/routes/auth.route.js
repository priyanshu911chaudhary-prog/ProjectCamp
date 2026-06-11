import {Router} from 'express';
import {registerUser, loginUser, logoutUser, getCurrentUser, verifyEmail, resendEmailVerificationLink, refreshAccessToken, changeCurrentPassword,forgotPasswordRequest,resetForgotPassword} from '../controllers/auth.controller.js';
import {userRegisterValidationRules,userLoginValidationRules,userChangeCurrentPasswordValidationRules,userForgotPasswordValidationRules,userResetForgotPasswordValidationRules} from '../validators/index.js';
import {validate} from '../middlewares/validator.middleware.js';
import {verifyJWT} from '../middlewares/auth.middleware.js';

const authRouter = Router();

//unprotected routes
authRouter.route('/register').post(userRegisterValidationRules(),validate, registerUser);
authRouter.route('/login').post(userLoginValidationRules(),validate, loginUser);
authRouter.route('/verify-email/:verificationToken').get(verifyEmail);
authRouter.route('/refresh-token').post(refreshAccessToken);
authRouter.route('/forgot-password').post(userForgotPasswordValidationRules(),validate, forgotPasswordRequest);
authRouter.route('/reset-password/:resetToken').post(userResetForgotPasswordValidationRules(),validate, resetForgotPassword);
//protected routes
authRouter.route('/logout').post(verifyJWT, logoutUser);
authRouter.route('/current-user').get(verifyJWT, getCurrentUser);
authRouter.route('/resend-verification-email').post(verifyJWT, resendEmailVerificationLink);
authRouter.route('/change-password').post(verifyJWT, userChangeCurrentPasswordValidationRules(),validate, changeCurrentPassword);

export default authRouter;