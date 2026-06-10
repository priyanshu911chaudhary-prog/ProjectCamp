import User from '../models/user.model.js';
import ApiResponse from '../utils/api-response.js';
import asyncHandler from '../utils/async-handler.js';
import ApiError from '../utils/api-errors.js';
import {sendEmail,emailVerificationTemplate} from '../utils/mail.js';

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

export default registerUser;