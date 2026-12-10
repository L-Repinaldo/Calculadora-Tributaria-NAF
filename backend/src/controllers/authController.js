const prisma = require('../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const asyncHandler = require('../utils/handler/asyncHandler');
const AuthError = require('../utils/errors/authError');

const authController = {

    register: asyncHandler(async (req, res) => {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            throw AuthError.MissingCredentials();
        }

        const userExists = await prisma.user.findUnique({
            where: { email }
        });

        if (userExists) {
            throw AuthError.EmailAlreadyExists();
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true
            }
        });

        return res.status(201).json({
            message: "Usuário cadastrado com sucesso!",
            user: newUser
        });
    }),

    login: asyncHandler(async (req, res) => {
        const { email, password } = req.body;

        if (!email || !password) {
            throw AuthError.MissingCredentials();
        }

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            throw AuthError.InvalidCredentials();
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            throw AuthError.InvalidCredentials();
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            message: "Login realizado com sucesso!",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    })
};

module.exports = authController;