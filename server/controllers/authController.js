import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken, setAuthCookie, clearAuthCookie } from '../utils/token.js';

function sendUser(res, user, status = 200) {
  const token = generateToken(user._id);
  setAuthCookie(res, token);
  res.status(status).json({ user: user.toJSON() });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(400);
    throw new Error('An account with this email already exists.');
  }

  const user = await User.create({ name, email, password });
  sendUser(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+password'
  );

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password.');
  }

  sendUser(res, user);
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    'wishlist',
    'name slug price images ratingAverage ratingCount stock isActive'
  );
  res.json({ user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const user = await User.findById(req.user._id);

  if (email && email.toLowerCase() !== user.email) {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(400);
      throw new Error('That email is already in use.');
    }
    user.email = email;
  }

  if (name) user.name = name;
  await user.save();

  res.json({ user: user.toJSON(), message: 'Profile updated.' });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error('Your current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.json({ message: 'Password updated successfully.' });
});

export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user.addresses.length >= 5) {
    res.status(400);
    throw new Error('You can save up to 5 addresses.');
  }

  user.addresses.push(req.body);
  await user.save();

  res.status(201).json({ user: user.toJSON(), message: 'Address saved.' });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(
    (address) => address._id.toString() !== req.params.addressId
  );
  await user.save();

  res.json({ user: user.toJSON(), message: 'Address removed.' });
});
