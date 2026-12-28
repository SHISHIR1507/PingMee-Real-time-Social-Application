import mongoose from "mongoose";   
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema({ 
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 10,
    },
    bio:{
        type: String,
        default: "Hey there! I am using PingMee",
    },
    profilePic:{
        type: String,
        default: "",
    },
    nativeLanguage: {
        type: String,
        default: "",
    },
    learningLanguage: {  
        type: String,
        default: "",
    },
    location: {
        type: String,
        default: "",
    },
    isOnboarded: {
        type: Boolean,
        default: false,
    },
    friends:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'}]
},{
    timestamps: true,
    toJSON: {
        // Never send the password hash to a client.
        transform: (doc, ret) => {
            delete ret.password;
            return ret;
        },
    },
});

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
        
    } catch (error) {
        next(error);
    }
})
userSchema.methods.isPasswordCorrect= async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
}


// Case-insensitive lookup, so accounts saved before emails were lower-cased still match.
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: String(email).trim() }).collation({ locale: "en", strength: 2 });
}

const User = mongoose.model("User", userSchema);




export default User;