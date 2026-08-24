const Notification = require('../models/Notification');

/**
 * Creates in-app notification for a single user
 */
const createNotification = async ({ userId, title, message, type = 'SYSTEM', link = '' }) => {
  try {
    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      link,
    });
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error.message);
    return null;
  }
};

/**
 * Broadcasts notification to multiple users
 */
const notifyMultipleUsers = async (userIds, { title, message, type = 'SYSTEM', link = '' }) => {
  try {
    const notifications = userIds.map((userId) => ({
      userId,
      title,
      message,
      type,
      link,
    }));
    await Notification.insertMany(notifications);
  } catch (error) {
    console.error('Error broadcasting notifications:', error.message);
  }
};

module.exports = {
  createNotification,
  notifyMultipleUsers,
};
