const T = require("../navigate/type");
const {
  createRoomAction,
  enterNameRoom,
  enterBudgetRoom,
  finalCreateRoom,
  joinUserToRoom,
  changeRoom,
  changeAction,
  addNameUser,
  addWishesUser,
  enterOrderInRoom,
  userRooms,
  menageRoom,
  changeBudgetRoomAction,
  changeUserNameRoomAction,
} = require("./helper");
const {
  createUser,
  getFileUser,
  setFileUser,
  getFileRoom,
} = require("../filesSystem/files");
//Набор готовой клавиатуры
const { botKeyboard } = require("./utils/keyboard");
const { removeLastMessages } = require("./utils/removeLastMessages");

//Движок на actions(navigate)

const setChatActions = async (bot, msg, user) => {
  switch (user.action) {
    case T.START: {
      switch (msg.text) {
        case T.CREATE_ROOM:
          return createRoomAction(bot, msg, user);
        case T.MENAGE_ROOM:
          return menageRoom(bot, msg, user);
        case T.CHANGE_ROOM:
          return changeRoom(bot, user);
        case T.MY_ROOMS:
          return userRooms(bot, msg, user);
        default:
          if (msg.text === "/start" || msg.text.startsWith("/start")) {
            return;
          } else if (msg.text.startsWith("Кімната ")) {
            const idFormat = msg.text.split(" ");
            const roomId = idFormat[idFormat.length - 1];
            console.log(roomId);
            return joinUserToRoom(bot, msg, roomId);
          }
          return bot.sendMessage(
            msg.from.id,
            "Вибачте, я вас не зрозумів",
            botKeyboard(user)
          );
      }
      break;
    }
    //Єкшены создания комнаты
    case T.ADD_USERNAME_ROOM:
      return enterNameRoom(bot, msg, user);
    case T.ADD_NAME_ROOM:
      return enterBudgetRoom(bot, msg, user);
    case T.ADD_BUDGET_ROOM:
      return enterOrderInRoom(bot, msg, user);
    case T.ADD_YOUR_ORDER:
      return finalCreateRoom(bot, msg, user);
    //-----------------------------

    //Экшен смены комнаты
    case T.CHANGE_ROOM:
      return changeAction(bot, msg, user);
    //-----------------

    //Экшены инициализации в комнате
    case T.ADD_NAME:
      return addNameUser(bot, msg, user);
    case T.ADD_WISHES:
      return addWishesUser(bot, msg, user);
    //----------------------------------

    //Экшен смены бюджета в комнате (домтупно только owner)
    case T.CHANGE_BUDGET:
      return changeBudgetRoomAction(bot, msg, user);
    //-----------------------------------

    //Экшн смены своего имени в комнате
    case T.CNANGE_NAME_IN_ROOM:
      return changeUserNameRoomAction(bot, msg, user);
    //-------------------------------

    default:
      break;
  }
};

//Запуск бота
async function start(bot, msg, user) {
  if (user) {
    await removeLastMessages(bot, user);
    const room = (await getFileRoom(user.currentRoomId)).data;
    const owner = room && room.owner == user.id;
    user.action = T.START;
    user.transfer = [];
    await setFileUser(user);
    const textMessage = room 
      ? `З поверненням до кімнати: ${room.name}\nПосилання для входу: https://t.me/YourHappySanta_Bot?start=room_${room.id}\nID-кімнати: ${room.id}\n\nБюджет подарунку цієї кімнати до ${room.budget}`
      : "Привіт! Я бот Таємного Санти";
    await bot.sendSticker(msg.chat.id, "./stickers/santa.png");
    await bot.sendMessage(
      msg.chat.id,
      textMessage,
      botKeyboard(user, owner)
    );
  } else if (!user) {
    await bot.sendSticker(msg.chat.id, "./stickers/santa.png");
    await createUser({
      ...msg.from,
      name: "",
      wishes: "",
      action: T.START,
      transfer: [],
    });
    await bot.sendMessage(
      msg.chat.id,
      "Привіт! Я бот Таємного Санти",
      botKeyboard()
    );
  }
}

//Запуск бота по рефералу(ссылке)
async function startByLink(bot, msg, user) {
  if (msg.text.startsWith("/start ")) {
    if (!user)
      await createUser({
        ...msg.from,
        name: "",
        wishes: "",
        action: T.START,
        transfer: [],
      });
    const startParam = msg.text.split(" ")[1];
    const roomId = startParam.split("_")[1];
    return joinUserToRoom(bot, msg, roomId);
  }
}

module.exports = {
  start,
  startByLink,
  setChatActions,
};
