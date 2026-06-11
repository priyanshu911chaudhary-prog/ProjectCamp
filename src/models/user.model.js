import mongoose,{Schema} from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const userSchema=new Schema(
    {
        avtar:{
            type:{
                url:String,
                localPath:String,
            },
            default:{
                url:'https://placehold.co/200x200',
                localPath:''
            }
        },
        username:{
            type:String,
            required:[true,"Username is required"],
            unique:true,
            lowercase:true,
            trim:true,
            index:true,
        },
        email:{
            type:String,
            required:[true,"Email is required"],
            unique:true,
            lowercase:true,
            trim:true,
        },
        fullName:{
            type:String,
            required:true,
            trim:true,
        },
        password:{
            type:String,
            required:[true,"Password is required"],
        },
        isEmailVerified:{
            type:Boolean,
            default:false,
        },
        refreshToken:{
            type:String,
        },
        forgotPasswordToken:{
            type:String,
        },
        forgotPasswordTokenExpiry:{
            type:Date,
        },
        emailVerificationToken:{
            type:String,
        },
        emailVerificationTokenExpiry:{
            type:Date,
        },
    },{
        timestamps:true,
    }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword=async function(candidatePassword){
    return await bcrypt.compare(candidatePassword,this.password);
}

userSchema.methods.generateAccessToken=function(){
    return jwt.sign(
        {   
            userId:this._id,
            username:this.username,
            email:this.email
        },
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn:process.env.ACCESS_TOKEN_EXPIRATION}
    );
}

userSchema.methods.generateRefreshToken=function(){
    return jwt.sign(
        {
            userId:this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn:process.env.REFRESH_TOKEN_EXPIRATION}
    );
}

userSchema.methods.generateTempToken=function(){ 
    const unhashedToken = crypto
                .randomBytes(32)
                .toString("hex");
    const hashedToken = crypto
                .createHash("sha256")
                .update(unhashedToken)
                .digest("hex");

    const tokenExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes


    return {        
        unhashedToken,
        hashedToken,
        tokenExpiry
    };
}


export default mongoose.model("User", userSchema)


