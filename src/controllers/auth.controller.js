const ConflictException = require('../exceptions/conflicts.exception');
const UnauthorizedException = require('../exceptions/unauthorized.exception');
const UserModel = require('../models/user.model');
const { generateToken, validateToken } = require('../utils/jwt');
const authValidationSchema = require('../validations/auth.validations');

const register = async (req, res, next) => {
  try {
    const { username, password } =
      await authValidationSchema.register.validateAsync(req.body, {
        stripUnknown: true,
        allowUnknown: true,
      });

    if (await UserModel.findOne({ username })) {
      next(new ConflictException('Username already exists', { username }));
      return;
    }
    const user = new UserModel({ username, password });

    await user.hashPassword();
    await user.save();

    const token = generateToken({ id: user.id, username: user.username });

    res.status(201).json({ success: true, data: { token } });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const user = await UserModel.findOne({ username }).exec();

    if (!user) {
      next(new UnauthorizedException('Invalid credentials'));
      return;
    }

    const validPassword = await user.validatePassword(password);

    if (!validPassword) {
      next(new UnauthorizedException('Invalid credentials'));
      return;
    }

    const token = generateToken({ id: user.id, username: user.username });

    res.json({ success: true, data: { token } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
};
