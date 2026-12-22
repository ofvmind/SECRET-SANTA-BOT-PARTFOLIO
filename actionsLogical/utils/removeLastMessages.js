const { setFileUser } = require("../../filesSystem/files");
const T = require("../../navigate/type");

const removeLastMessages = async (bot, user, reSetFile = true) => {
  try {
    if (user.lastMessagesId.length) {
      const deletePromises = user.lastMessagesId.map((messageID) =>
        bot.deleteMessage(user.id, messageID)
      );
      await Promise.all(deletePromises);

      user.lastMessagesId = [];

      if (reSetFile) await setFileUser(user);
    }
  } catch (e) {
    console.log(e.message);
  }
};

const removeOnlyLastMessage = async (bot, user) => {
  try {
    if (user.lastMessagesId.length) {
      await bot.deleteMessage(user.id, user.lastMessagesId[0]);
      user.lastMessagesId = [];
      await setFileUser(user);
    }
  } catch (e) {
    console.log(e.message);
  }
};

module.exports = {
  removeLastMessages,
  removeOnlyLastMessage
};
