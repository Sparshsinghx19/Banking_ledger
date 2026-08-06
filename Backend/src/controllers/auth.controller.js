const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs'); 

/**
 * - user registration controller
 * - This function handles the registration of a new user.
 * - It checks if the email already exists in the database.
 */
async function registerUser(req, res) {

    // Extract email, password, and name from the request body
    const { email, password, name } = req.body;

    const isExists = await userModel.findOne({ email });

    if (isExists) {
        return res.status(400).json({ message: 'Email already exists' });
    }

    const user = new userModel.create({ email, password, name });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' });

    res.cookie('token', token)


    res.status(201).json({
        user: {
            _id: user._id,
            email: user.email,
            name: user.name,
        },
        token
    });


}


/**
 * - user login controller
 * - This function handles the login of an existing user.
 * - It checks if the email exists and if the provided password matches the stored hashed password.
 */
async function loginUser(req, res) {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email }).select('+password');

    // res.status(401) because it indicates that the request has not been applied because it lacks valid authentication credentials for the target resource. In this case, it means that the provided email or password is incorrect, and the user is not authorized to access the requested resource.
    if(!user){
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' });

    res.cookie('token', token)

    res.status(200).json({
        user: {
            _id: user._id,
            email: user.email,  
            name: user.name,
        },
        token
    });
}


module.exports = {
    registerUser,
    loginUser
};

