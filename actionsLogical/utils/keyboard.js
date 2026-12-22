const T = require("../../navigate/type");
const { getFileRoom, setFileUser } = require("../../filesSystem/files");
const TEXT = require("../../inlineButtons/text");
const QUERY = require("../../inlineButtons/QUERY");

const botKeyboard = (user) => {
  try {
    let keyboard;
    if (user) {
      if (user.currentRoomId) {
        keyboard = [     
          [T.MENAGE_ROOM],
          [T.MY_ROOMS],
          [T.CREATE_ROOM],
          [T.CHANGE_ROOM],
        ]
      } else {
        keyboard = user.rooms.length
          ? [[T.MY_ROOMS], [T.CREATE_ROOM], [T.CHANGE_ROOM]]
          : [[T.CREATE_ROOM], [T.CHANGE_ROOM]];
      }
    } else keyboard = [[T.CREATE_ROOM], [T.CHANGE_ROOM]];

    return {
      reply_markup: {
        keyboard,
        resize_keyboard: true,
      },
    };
  } catch (e) {
    console.log(e.message);
  }
};

const menageRoomKeyboard = (user, owner = false) => {
  try {

    let inline_keyboard;
  
    if (user) {
      inline_keyboard = owner
        ? [ 
            [{ text: TEXT.SHUFFLE, callback_data: QUERY.SHUFFLE }],
            [{ text: TEXT.WHO_MY_SANTA, callback_data: QUERY.WHO_MY_SANTA}],
            [{ text: TEXT.CHANGE_BUDGET, callback_data: QUERY.CHANGE_BUDGET }],
            [{ text: TEXT.CHANGE_NAME, callback_data: QUERY.CHANGE_NAME }],
            [{ text: TEXT.LIST, callback_data: QUERY.LIST_PARTICIPANTS }],
            [{ text: TEXT.EXIT_ROOM, callback_data: QUERY.EXIT_ROOM }],
          ]
        : [ 
            [{ text: TEXT.WHO_MY_SANTA, callback_data: QUERY.WHO_MY_SANTA}],
            [{ text: TEXT.CHANGE_NAME, callback_data: QUERY.CHANGE_NAME }],
            [{ text: TEXT.LIST, callback_data: QUERY.LIST_PARTICIPANTS }],
            [{ text: TEXT.EXIT_ROOM, callback_data: QUERY.EXIT_ROOM }],
          ];
      return {
        reply_markup: {
          inline_keyboard,
        },
      };
    }
  } catch (e) {
    console.log(e.message);
  }
};

async function roomListKeyboard(bot, msg, user) {
  try {
    const rooms = [];
    for (const roomId of user.rooms) {
      const room = (await getFileRoom(roomId)).data;
      rooms.push(room);
    }
    const buttons = rooms.map((room) => {
      const roomName =
        room.name.length > 20 ? room.name.slice(0, 20) + "...." : room.name;
      return [
        {
          text: `  🎉    ${roomName}     🎉  `,
          callback_data: `room ${room.id}`,
        },
      ];
    });
    if (user.lastMessagesId && user.lastMessagesId.length) {
      for (const messageID of user.lastMessagesId) {
        await bot.deleteMessage(user.id, messageID);
      }
      user.lastMessagesId = [];
    }
    const message = await bot.sendMessage(
      user.id,
      "🎅🏼Ваші кімнати, для переходу у кімнату нажміть на неї🎅🏼",
      {
        reply_markup: {
          inline_keyboard: buttons,
        },
      }
    );
    console.log(user);
    user.lastMessagesId = user.lastMessagesId.concat(
      message.message_id,
      msg.message_id
    );
    await setFileUser(user);
  } catch (e) {
    console.log(e.message);
  }
}

const whoMySantaQuery = {
  reply_markup: {
    inline_keyboard: [
      [{ text: TEXT.YES, callback_data: QUERY.BUY_YES }],
      [{ text: TEXT.NO, callback_data: QUERY.DENIED_ACTION }],
    ],
  },
};

module.exports = {
  botKeyboard,
  menageRoomKeyboard,
  roomListKeyboard,
  whoMySantaQuery,
};
