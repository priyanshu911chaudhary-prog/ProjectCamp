import User from '../models/user.model.js';
import ApiResponse from '../utils/api-response.js';
import asyncHandler from '../utils/async-handler.js';
import ApiError from '../utils/api-errors.js';
import {sendEmail,emailVerificationTemplate,passwordResetTemplate} from '../utils/mail.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const generateAccessAndRefreshTokens=async(userId)=>{
    try{
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();
        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave:false});
        return {accessToken, refreshToken};
    }catch(error){
        throw new ApiError(500, "Error generating tokens", [], error.stack);
    }
}

const registerUser=asyncHandler(async(req,res)=>{
    const {username, email, password, role, fullName} = req.body;

    const existingUser = await User.findOne({
        $or:[
            {email},
            {username}
        ]
    });

    if(existingUser){
        throw new ApiError(400, "User with the provided email or username already exists",[])
    }

    const newUser = await User.create({
        email,
        username,
        password,
        role,
        fullName,
        isEmailVerified: false
    })

    const {unhashedToken,hashedToken,tokenExpiry} = newUser.generateTempToken();
    newUser.emailVerificationToken = hashedToken;
    newUser.emailVerificationTokenExpiry = tokenExpiry;
    await newUser.save({validateBeforeSave:false});

    await sendEmail(
        {
            email: newUser?.email,
            subject: "Verify Your Email Address",
            mailgenContent: emailVerificationTemplate(
                newUser?.username, 
                `${req.protocol}://${req.get("host")}/api/v1/users/verify-email?token=${unhashedToken}`)
        }
    );

    const Createduser = await User.findById(newUser._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -forgotPasswordToken -forgotPasswordTokenExpiry");

    if(!Createduser){
        throw new ApiError(500, "Error creating user", [], "User creation failed");
    }

    return res
        .status(201)
        .json(new ApiResponse(201, "User registered successfully and email verification link sent", { user: Createduser }));
});

const loginUser=asyncHandler(async(req,res)=>{
    const {email, password,username} = req.body;
    if(!email){
        throw new ApiError(400, "Email is required for login", [])
    }

    const user= await User.findOne({email})

    if(!user){
        throw new ApiError(400, "Invalid email or password", [])
    }

    const isPasswordValid= await user.comparePassword(password);

    if(!isPasswordValid){
        throw new ApiError(400, "Invalid email or password", [])
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id);

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -forgotPasswordToken -forgotPasswordTokenExpiry");

    const options={
        httpOnly:true,
        secure:true
    }

    return res
        .status(200)
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .json(
            new ApiResponse(
                200,
                "Login successful",
                {
                     user: loggedInUser,
                     accessToken
                 }
            )
        );

});

const logoutUser=asyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(req.user._id,
        {
        $set:{
            refreshToken:null
            }
        },
        {
            new:true,
        }   
    );

    const options={
        httpOnly:true,
        secure:true,
    }
    return res
        .status(200)
        .clearCookie("refreshToken", options)
        .clearCookie("accessToken", options)
        .json(new ApiResponse(200, "Logout successful", {}));
});

const getCurrentUser=asyncHandler(async(req,res)=>{
    return res
        .status(200)
        .json(new ApiResponse(
            200,
            req.user,
            "Current user fetched successfully", 
        )
    );
});

const verifyEmail=asyncHandler(async(req,res)=>{
    const {verificationToken} = req.params;

    if(!verificationToken){
        throw new ApiError(400, "Verification token is required", [])
    }

    let hashedToken=crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

    const user=await User.findOne(
        {
            emailVerificationToken:hashedToken,
            emailVerificationTokenExpiry:{$gt:Date.now()}
        },
    );

    if(!user){
        throw new ApiError(400, "Invalid or expired verification token", [])
    }

    user.emailVerificationToken=null;
    user.emailVerificationTokenExpiry=null;
    user.isEmailVerified=true;
    await user.save({validateBeforeSave:false});

    return res
        .status(200)
        .json(new ApiResponse(200, "Email verified successfully", { isEmailVerified: user.isEmailVerified }));
});

const resendEmailVerificationLink=asyncHandler(async(req,res)=>{
    const user=await User.findById(req.user?._id);

    if(!user){
        throw new ApiError(404, "User not found", [])
    }

    if(user.isEmailVerified){
        throw new ApiError(400, "Email is already verified", [])
    }

    const {unhashedToken,hashedToken,tokenExpiry} = newUser.generateTempToken();
    newUser.emailVerificationToken = hashedToken;
    newUser.emailVerificationTokenExpiry = tokenExpiry;
    await newUser.save({validateBeforeSave:false});

    await sendEmail(
        {
            email: newUser?.email,
            subject: "Verify Your Email Address",
            mailgenContent: emailVerificationTemplate(
                newUser?.username, 
                `${req.protocol}://${req.get("host")}/api/v1/users/verify-email?token=${unhashedToken}`)
        }
    );

    return res
        .status(200)
        .json(new ApiResponse(200, "Email verification link resent successfully", {}));
});

const refreshAccessToken=asyncHandler(async(req,res)=>{
   const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if(!incomingRefreshToken){
        throw new ApiError(400, "Refresh token is required", [])
    }
    try{
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedToken?.userId);
        if(!user){
            throw new ApiError(401, "Invalid refresh token", [])
        }
        if(incomingRefreshToken !== user?.refreshToken){
            throw new ApiError(401, "expired refresh token", [])
        }

        const options={
            httpOnly:true,
            secure:true,
        }

        const {accessToken, refreshToken:newRefreshToken} = await generateAccessAndRefreshTokens(user._id);

        user.refreshToken = newRefreshToken;

        await user.save({validateBeforeSave:false});

        return res
            .status(200)
            .cookie("refreshToken", newRefreshToken, options)
            .cookie("accessToken", accessToken, options)
            .json(new ApiResponse(200, "Access token refreshed successfully", { accessToken, newRefreshToken }));

    }catch(error){
        throw new ApiError(401, "Invalid refresh token", [], error.stack);
    }
});

const forgotPasswordRequest=asyncHandler(async(req,res)=>{
    const {email} = req.body;
    const user = await User.findOne({email});

    if(!user){
        throw new ApiError(404, "User with the provided email not found", [])
    }

    const {unhashedToken, hashedToken, tokenExpiry} = user.generateTempToken();

    user.forgotPasswordToken = hashedToken;
    user.forgotPasswordTokenExpiry = tokenExpiry;
    await user.save({validateBeforeSave:false});

    await sendEmail(
        {
            email: user?.email,
            subject: "Password Reset Request",
            mailgenContent: passwordResetTemplate(
                user?.username,
                `${process.env.FORGOT_PASSWORD_URL}?token=${unhashedToken}`
            ),
        }
    );

    return res
        .status(200)
        .json(new ApiResponse(200, "Password reset link sent to email successfully", {}));
});

const resetForgotPassword=asyncHandler(async(req,res)=>{
    const {resetToken} = req.params;
    const {newPassword} = req.body;

    let hashedToken=crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
    
    const user=await User.findOne(
        {
            forgotPasswordToken:hashedToken,
            forgotPasswordTokenExpiry:{$gt:Date.now()}
        },
    );

    if(!user){
        throw new ApiError(400, "Invalid or expired password reset token", [])
    }

    user.forgotPasswordToken = null;
    user.forgotPasswordTokenExpiry = null;

    user.password = newPassword;
    
    await user.save({validateBeforeSave:false});

    return res
        .status(200)
        .json(new ApiResponse(200, "Password reset successfully", {}));
});

const changeCurrentPassword=asyncHandler(async(req,res)=>{
    const {currentPassword, newPassword} = req.body;

    const user = await User.findById(req.user?._id);

    const isCurrentPasswordValid = await user.comparePassword(currentPassword);

    if(!isCurrentPasswordValid){
        throw new ApiError(400, "Invalid current password", [])
    }

    user.password = newPassword;
    await user.save({validateBeforeSave:false});

    return res
        .status(200)
        .json(new ApiResponse(200, "Password changed successfully", {}));
});


export {
    registerUser, 
    loginUser, 
    logoutUser, 
    getCurrentUser, 
    verifyEmail, 
    resendEmailVerificationLink, 
    refreshAccessToken, 
    changeCurrentPassword,
    forgotPasswordRequest,
    resetForgotPassword
};    
