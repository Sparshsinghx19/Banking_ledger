const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Email is required for creating a user'],
        trim: true,
        lowercase: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please use a valid email address'],
        unique: [true, 'Email already exists.']
    },
    name: {
        type: String,
        required: [true, 'Name is required for creating a user'],   
    },
    password: {
        type: String,
        required: [true, 'Password is required for creating a user'],
        minlength: [6, 'Password must be at least 6 characters long'],
        select: false // Exclude password from query results by default
    }
}, { timestamps: true });


// Pre-save hook to hash the password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) { 
        return;
    }

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
    return;
});


// Method to compare the provided password with the hashed password in the database
userSchema.methods.comparePassword = async function (Password) {

    return await bcrypt.compare(Password, this.password);
};

// Create the user model using the schema
const userModel = mongoose.model('user', userSchema);

module.exports = userModel;