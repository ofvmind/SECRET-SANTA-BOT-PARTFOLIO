const T = require("../navigate/type");
const {
  createRoom,
  addRoomInUser,
  createUser,
  setFileUser,
  setFileRoom,
  getFileUser,
  getFileRoom,
} = require("../filesSystem/files");
const { v4 } = require("uuid");
//Набор готовой клавиатуры
const {
  whoMySantaQuery,
  botKeyboard,
  roomListKeyboard,
  menageRoomKeyboard,
} = require("./utils/keyboard");
const PRICE = require("../donate/pricing");
const { writeError, errorFormater } = require("../errors/errorsCatch");
const TEXT = require("../inlineButtons/text");
const QUERY = require("../inlineButtons/QUERY");
const { removeLastMessages, removeOnlyLastMessage } = require("./utils/removeLastMessages");

//Создание комнаты
//Ввод как будут звать владельца комнаты(кто создаёт)

const createRoomAction = async (bot, msg, user) => {
  try {
    user.action = T.ADD_USERNAME_ROOM;

    await setFileUser(user);

    return bot.sendMessage(user.id, T.ADD_USERNAME_ROOM);
  } catch (e) {
    await errorFormater(bot, user, "createRoomAction", e);
  }
};

//Введение имя комнаты

const enterNameRoom = async (bot, msg, user) => {
  try {
    user.action = T.ADD_NAME_ROOM;
    user.transfer.push(msg.text);
    await setFileUser(user);
    return bot.sendMessage(user.id, T.ADD_NAME_ROOM);
  } catch (e) {
    await errorFormater(bot, user, "enterBudgetRoom", e);
  }
};

//Введение бюджета подарка(При созжание комнаты)
const enterBudgetRoom = async (bot, msg, user) => {
  try {
    user.transfer.push(msg.text);
    user.action = T.ADD_BUDGET_ROOM;
    await setFileUser(user);
    return bot.sendMessage(user.id, T.ADD_BUDGET_ROOM);
  } catch (e) {
    await errorFormater(bot, user, "enterBudgetRoom", e);
  }
};

//Введение желания для новой комнаты(владельца)
const enterOrderInRoom = async (bot, msg, user) => {
  try {
    user.transfer.push(msg.text);
    user.action = T.ADD_YOUR_ORDER;
    await setFileUser(user);
    return bot.sendMessage(user.id, T.ADD_YOUR_ORDER);
  } catch (e) {
    await errorFormater(bot, user, "enterBudgetRoom", e);
  }
};

const finalCreateRoom = async (bot, msg, user) => {
  try {
    user.action = T.START;
    const roomId = v4();
    await createRoom(user, roomId);
    const room = (await getFileRoom(roomId)).data;
    room.name = user.transfer[1];
    room.results[user.id] = {
      username: user.username,
      name: user.transfer[0],
      order: msg.text,
      whom: "",
    };
    const roomLink = `https://t.me/YourHappySanta_Bot?start=room_${roomId}`;
    room.owner = user.id;
    room.budget = user.transfer[2];
    user.transfer = [];
    user.rooms.push(roomId);
    user.currentRoomId = roomId;
    await setFileRoom(room);
    await setFileUser(user);
    return bot.sendMessage(
      user.id,
      `Кімната створена! Посилання для входу до кімнати: ${roomLink}\n\nID-кімнати: ${roomId}\nБюджет подарунку цієї кімнати до ${room.budget}`,
      botKeyboard(user)
    );
  } catch (e) {
    await errorFormater(bot, user, "finalCreateRoom", e);
  }
};

//Присоединение к комнате
//Функция сырая

const joinUserToRoom = async (bot, msg, roomId) => {
  try {
    const user = (await getFileUser(msg.from.id)).data;
    const room = (await getFileRoom(roomId)).data;
    const isSignedToRoom = user.rooms.includes(roomId);
    if (isSignedToRoom) {
      if (user.lastMessagesId.length) {
        await bot.deleteMessage(user.id, user.lastMessagesId[0]);
        user.lastMessagesId = [];
      }
      user.currentRoomId = roomId;
      await setFileUser(user);
      return bot.sendMessage(
        user.id,
        `З поверненням до кімнати: ${room.name}\nПосилання для входу: https://t.me/YourHappySanta_Bot?start=room_${roomId}\nID-кімнати: ${roomId}\n\nБюджет подарунку цієї кімнати до ${room.budget}`,
        botKeyboard(user)
      );
    }
    user.action = T.ADD_NAME;
    //Проверка есть ли пользователь в этой комнате
    //-----------------------------------------
    //console.log(user);
    // await addRoomInUser(msg.from.id, roomId);
    // Использовал addRoomInUser но пока перещёл на просто push.Возникло нелогичное поведение
    //Ищу причины
    user.rooms.push(roomId);
    room.results[user.id] = {
      username: user.username,
      name: "",
      order: "",
      whom: "",
    };
    await setFileRoom(room);
    user.currentRoomId = roomId;
    await setFileUser(user);
    await bot.sendMessage(
      user.id,
      `Ви увійшли до кімнати: ${room.name}\n\nID-кімнати: ${roomId}\n\nБюджет подарунку цієї кімнати до ${room.budget}`
    );
    await bot.sendMessage(
      user.id,
      "Введіть ваше ім'я для участі в Таємному Санті:",
      { reply_markup: { remove_keyboard: true } }
    );
  } catch (e) {
    console.error(e);
  }
};

//Добавление имени участника

async function addNameUser(bot, msg, user) {
  try {
    user.action = T.ADD_WISHES;
    user.transfer.push(msg.text);
    await setFileUser(user);
    await bot.sendMessage(msg.chat.id, T.ADD_WISHES);
  } catch (e) {
    await errorFormater(bot, user, "addNameUser", e);
  }
}

//Добавленин желайний

async function addWishesUser(bot, msg, user) {
  try {
    user.action = T.START;
    await setFileUser(user);
    const room = (await getFileRoom(user.currentRoomId)).data;
    room.results[user.id] = {
      username: user.username,
      name: user.transfer[0],
      order: msg.text,
      whom: "",
    };
    await setFileRoom(room);
    const people = Object.keys(room.results);
    //console.log(people);
    for (const userId of people) {
      await bot.sendMessage(
        userId,
        user.transfer[0] + " приєднався(-лась) до гри!"
      );
    }
    return bot.sendMessage(
      user.id,
      "Вітаю🎅🏼\nВи уввійшли до кімнати",
      botKeyboard(user)
    );
  } catch (e) {
    await errorFormater(bot, user, "addWishesUser", e);
  }
}

//Управление комнатой (отправка кнопок)

const menageRoom = async (bot, msg, user) => {
  try {
    const room = (await getFileRoom(user.currentRoomId)).data;
    const owner = room.owner == user.id;
    await removeLastMessages(bot, user, false);
    const message = await bot.sendMessage(
      user.id,
      `Вітаю🎅🏼Оберіть вашу дію у кімнаті\n\n${room.name}`,
      menageRoomKeyboard(user, owner)
    );
    user.lastMessagesId = user.lastMessagesId.concat(
      message.message_id,
      msg.message_id
    );
    await setFileUser(user);
  } catch (e) {
    return errorFormater(bot, user, "menageRoom", e);
  }
};

//Смена бюджета комнаты

const changeBudgetRoom = async (bot, user) => {
  try {
    user.action = T.CHANGE_BUDGET;
    await removeOnlyLastMessage(bot, user, false);
    const message = await bot.sendMessage(
      user.id,
      "Введіть новий бюджет кімнати",
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: TEXT.CENCEL, callback_data: QUERY.DENIED_ACTION }],
          ],
        },
      }
    );
    user.lastMessagesId.push(message.message_id);
    await setFileUser(user);
  } catch (e) {
    return errorFormater(bot, user, "changeBudgetRoom", e);
  }
};

const changeBudgetRoomAction = async (bot, msg, user) => {
  try {
    const room = (await getFileRoom(user.currentRoomId)).data;
    room.budget = msg.text;
    user.action = T.START;
    await removeOnlyLastMessage(bot, user);
    await setFileRoom(room);
    await bot.sendMessage(
      user.id,
      `Бюджет кімнати ${room.name} змінено на ${room.budget}`
    );
  } catch (e) {
    return errorFormater(bot, user, "changeBudgetRoomAction", e);
  }
};

//Смена своего имени в комнате

const changeUserNameRoom = async (bot, user) => {
  try {
    user.action = T.CNANGE_NAME_IN_ROOM;
    await removeOnlyLastMessage(bot, user);
    const message = await bot.sendMessage(
      user.id,
      "Введіть нове ім'я у кімнаті",
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: TEXT.CENCEL, callback_data: QUERY.DENIED_ACTION }],
          ],
        },
      }
    );
    user.lastMessagesId.push(message.message_id);
    await setFileUser(user);
  } catch (e) {
    return errorFormater(bot, user, "changeUserNameRoom", e);
  }
};

const changeUserNameRoomAction = async (bot, msg, user) => {
  try {
    const room = (await getFileRoom(user.currentRoomId)).data;
    room.results[user.id].name = msg.text;
    user.action = T.START;
    await removeOnlyLastMessage(bot, user);
    await setFileRoom(room);
    await bot.sendMessage(
      user.id,
      `У кімнаті ${room.name}, ви змінили ім'я на ${msg.text}`
    );
  } catch (e) {
    return errorFormater(bot, user, "changeUserNameRoomAction", e);
  }
};

//Смена комнаты

const changeRoom = async (bot, user) => {
  try {
    user.action = T.CHANGE_ROOM;
    await setFileUser(user);
    return bot.sendMessage(user.id, "Введіть ID-кімнати");
  } catch (e) {
    await errorFormater(bot, user, "changeRoom", e);
  }
};

const changeAction = async (bot, msg, user) => {
  try {
    user.action = T.START;
    const roomId = msg.text;
    await setFileUser(user);
    if ((await getFileRoom(msg.text)).data)
      return joinUserToRoom(bot, msg, roomId);
    return bot.sendMessage(
      msg.from.id,
      "Такої кімнати не існує",
      botKeyboard(user)
    );
  } catch (e) {
    await errorFormater(bot, user, "changeAction", e);
  }
};

//Мои комнаты (смена комнат по ссылкам)

const userRooms = async (bot, msg, user) => {
  try {
    //await bot.deleteMessage(user.id, msg.message_id);
    return roomListKeyboard(bot, msg, user);
  } catch (e) {
    await errorFormater(bot, user, "userRooms", e);
  }
};

//Покинуть комнату

async function exitRoomAction(bot, user) {
  try {
    const room = (await getFileRoom(user.currentRoomId)).data;
    if (user.id == room.owner) {
      await removeLastMessages(bot, user);
      return bot.sendMessage(
        user.id,
        `Капітан кімнати не може покинути її`
      );
    }
    user.rooms.filter((roomId) => roomId !== user.currentRoomId);
    user.currentRoomId = "";
    await removeOnlyLastMessage(bot, user);
    return bot.sendMessage(
      user.id,
      `Ви покинули кімнату ${room.name}`,
      botKeyboard(user)
    );
  } catch (e) {
    await errorFormater(bot, user, "actionExitRoom", e);
  }
}

//Список участников комнаты

async function showParticipantsList(bot, user) {
  try {
    const room = (await getFileRoom(user.currentRoomId)).data;
    const people = Object.values(room.results);
    const participantNames = people.map((p) => `@${p.username} ${p.name}`).join("\n");
    await bot.sendMessage(user.id, "Учасники:\n" + participantNames);
    await removeOnlyLastMessage(bot, user);
  } catch (e) {
    await errorFormater(bot, user, "showParticipantsList", e);
  }
}

//Запрос бота на старт розыгрыша в комнате

async function shuffleRoom(bot, user) {
  try {
    const room = (await getFileRoom(user.currentRoomId)).data;
    if (user.id != room.owner)
      return bot.sendMessage(user.id, "Ви не є власником кімнати");
    await removeOnlyLastMessage(bot, user);
    const message = await bot.sendMessage(
      user.id,
      `Ви хочете провести жеребкування у кімнаті\n${room.name}`,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: TEXT.YES, callback_data: QUERY.START_SHUFFLE }],
            [{ text: TEXT.NO, callback_data: QUERY.DENIED_ACTION }],
          ],
        },
      }
    );
    user.lastMessagesId.push(message.message_id);
    await setFileUser(user);
  } catch (e) {
    await errorFormater(bot, user, "shuffleRoom", e);
  }
}

//Розыгрыш в комнате

async function shuffleRoomAction(bot, user) {
  try {
    await removeOnlyLastMessage(bot, user);
    await setFileUser(user);
    const room = (await getFileRoom(user.currentRoomId)).data;
    const people = Object.keys(room.results);
    const completedWishes = Object.values(room.results).every(
      (person) => person.hasOwnProperty("order") && person.order.trim()
    );

    if (people.length < 2) {
      await removeOnlyLastMessage(bot, user);
      return bot.sendMessage(
        user.id,
        "Недостатньо учасників для жеребкування."
      );
    }
    if (!completedWishes) {
      return bot.sendMessage(
        user.id,
        "Не всі учасники указали свої бажання до подарнку."
      );
    }

    function shuffleArray(arr) {
      let newArr;
      do {
        newArr = [...arr];
        for (let i = newArr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
        }
      } while (newArr.some((el, index) => el == arr[index]));
      return newArr;
    }

    const shuffled = shuffleArray(people);

    const updatedResults = [];

    for (let i = 0; i < shuffled.length; i++) {
      const user = (await getFileUser(shuffled[i])).data;
      const toWhomPresent = (await getFileUser(people[i])).data;

      updatedResults.push({
        id: user.id,
        username: user.username,
        name: room.results[user.id].name,
        order: room.results[user.id].order,
        whom: toWhomPresent.id,
      });

      await bot.sendMessage(user.id, "Вітаю🎅");
      await bot.sendMessage(
        user.id,
        `У кімнаті ${room.name} було проведено жеребкування`
      );
      await bot.sendMessage(
        user.id,
        `Ви - Таємний Санта для @${toWhomPresent.username}, (${
          room.results[toWhomPresent.id].name
        })!🎅`
      );
      await bot.sendMessage(
        user.id,
        `Ось його(її) побажання. ${room.results[toWhomPresent.id].order}`
      );
    }

    room.results = updatedResults.reduce((acc, { id, ...data }) => {
      acc[id] = data;
      return acc;
    }, {});
    room.shuffled = true;
    await setFileRoom(room);
  } catch (e) {
    await errorFormater(bot, user, "shuffleRoomAction", e);
  }
}

//Отмена запроса на действие (удаление кнопок);

async function deniedAction(bot, user) {
  try {
    user.action = T.START;
    await removeLastMessages(bot, user);
  } catch (e) {
    await errorFormater(bot, user, "deniedAction", e);
  }
}

//Узнать кто твой Санта

async function whoMySecretSanta(bot, user) {
  try {
    const room = (await getFileRoom(user.currentRoomId)).data;
    if (room.shuffled) {
      if (user.paymentPoint < PRICE.WHO_MY_SECRET_SANTA) {
        await removeOnlyLastMessage(bot, user);
        return bot.sendMessage(
          user.id,
          `Вам не вистачає коїнів\n\nЦя послуга коштує 10 койнів`
        );
      } else {
        await removeOnlyLastMessage(bot, user);
        const message = await bot.sendMessage(
          user.id,
          `Ви хочете взнати хто ваш Таємний Санта\nУ кімнаті ${room.name}\nЗ вашого рахунку буде списано 10 коїнів за цю послугу`,
          whoMySantaQuery
        );
        user.lastMessagesId.push(message.message_id,);
        await setFileUser(user);
      }
    } else
      await removeOnlyLastMessage(bot, user);
      return bot.sendMessage(
        user.id,
        "У цій кімнаті ще не було проведено жеребкування"
      );
  } catch (e) {
    await errorFormater(bot, user, "whoMySecretSanta", e);
  }
}

async function actionWhoMySecretSanta(bot, user) {
  try {
    //В user.lastMessagesId находиться id`s последних 2-ух сообщений
    await removeLastMessages(bot, user, false);

    const room = (await getFileRoom(user.currentRoomId)).data;
    const people = Object.values(room.results);

    const secretSanta = people.find((person) => person.whom == user.id);
    console.log(secretSanta);

    user.paymentPoint -= PRICE.WHO_MY_SECRET_SANTA;
    await setFileUser(user);
    return bot.sendMessage(
      user.id,
      `З вашого рахунку знято 10 койнів\n\nВаш таємний Санта: @${secretSanta.username}, (${secretSanta.name})`
    );
  } catch (e) {
    console.error(e);
    await bot.sendMessage(
      user.id,
      "Сталася помилка під час обробки вашого запиту. Будь ласка, спробуйте знову."
    );
  }
}

module.exports = {
  enterNameRoom,
  enterBudgetRoom,
  enterOrderInRoom,
  finalCreateRoom,
  joinUserToRoom,
  menageRoom,
  changeBudgetRoom,
  changeBudgetRoomAction,
  changeUserNameRoom,
  changeUserNameRoomAction,
  createRoomAction,
  changeRoom,
  changeAction,
  userRooms,
  addNameUser,
  addWishesUser,
  exitRoomAction,
  showParticipantsList,
  shuffleRoom,
  shuffleRoomAction,
  deniedAction,
  whoMySecretSanta,
  actionWhoMySecretSanta,
};
