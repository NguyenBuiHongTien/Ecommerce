import express from "express";
import asyncHandler from "express-async-handler";
import { protect, admin } from "../Middleware/AuthMiddleware.js";
import User from "../Models/UserModel.js";
import generateToken from "../utils/generateToken.js";
import { randomBytes } from "node:crypto";
import { verifyGoogleCredential } from "../config/PassPort.js";

const userRouter = express.Router();

userRouter.post("/google/callback", asyncHandler(async (req, res) => {
    const claims = await verifyGoogleCredential(req.body.token);
    if (!claims) {
        res.status(401);
        throw new Error("Invalid Google credential");
    }

    let user = await User.findOne({ googleSubject: claims.sub });
    if (!user) {
        const email = claims.email.toLowerCase();
        if (await User.exists({ email })) {
            res.status(409);
            throw new Error("Sign in with the existing account password");
        }
        user = await User.create({
            name: claims.name || email,
            email,
            googleSubject: claims.sub,
            password: randomBytes(32).toString("hex"),
        });
    }
    res.json({
        _id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin,
        token: generateToken(user.id),
    });
}));

// Login
userRouter.post(
    "/login",
    asyncHandler(async (req, res) => {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id),
                createdAt: user.createdAt,
            });
        } else {
            res.status(401);
            throw new Error("Invalid Email or Password");
        }
    })
);

// Register
userRouter.post(
    "/",
    asyncHandler(async (req, res) => {
        const { name, email, password } = req.body;
        const userExists = await User.findOne({ email });

        if (userExists) {
            res.status(400);
            throw new Error("User already exists");
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                token: generateToken(user._id),
            });
        } else {
            res.status(400);
            throw new Error("Invalid User Data");
        }
    })
);

// Profile
userRouter.get(
    "/profile",
    protect,
    asyncHandler(async (req, res) => {
        const user = await User.findById(req.user._id);

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                isAdmin: user.isAdmin,
                createdAt: user.createdAt,
            });
        } else {
            res.status(404);
            throw new Error("User not found");
        }
    })
);

// Update profile
userRouter.put(
    "/profile",
    protect,
    asyncHandler(async (req, res) => {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;

            if (req.body.password) {
                user.password = req.body.password;
            }

            const updateUser = await user.save();
            res.json({
                _id: updateUser._id,
                name: updateUser.name,
                email: updateUser.email,
                isAdmin: updateUser.isAdmin,
                createdAt: updateUser.createdAt,
                token: generateToken(updateUser._id),
            });
        } else {
            res.status(404);
            throw new Error("User not found");
        }
    })
);

// Get all user admin
userRouter.get(
    "/",
    protect,
    admin,
    asyncHandler(async (req, res) => {
        const users = await User.find({}).select("-password -googleSubject");
        res.json(users);
    })
);

export default userRouter;
