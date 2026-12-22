require("dotenv").config();
const T = require("../navigate/type");
const TelegramBot = require("node-telegram-bot-api");
const { start, startByLink, setChatActions } = require("../actionsLogical/actions");
const { readUser, createUser } = require('../filesSystem/files');
const { joinUserToRoom, actionWhoMySecretSanta, shuffleRoomAction, deniedAction, exitRoomAction, showParticipantsList, changeBudgetRoom, changeUserNameRoom, whoMySecretSanta, shuffleRoom } = require('../actionsLogical/helper');
const QUERY = require("../inlineButtons/QUERY");

const token = process.env.TOKEN;
const bot = new TelegramBot(token, { polling: true });

bot.setMyCommands([{ command: T.START, description: "🎅🏼 Почати гру" }]);

async function startBot() {
  bot.on('message', async msg => {
    try {
      const chatId = msg.chat.id;
      const text = msg.text;
      const user = (await readUser(msg.from.id)).data;
     // console.log(user)
  
      user && await setChatActions(bot, msg, user);
  
      switch(text) {
        case T.START: return start(bot, msg, user);
        //Ищу пути замены дэфолтного поведения
        //Сейчас по умолчанию проверяеться при подключение по ссылке
        //Содержит ли текст команду /start и являеться ли ссылкой
        //Но это много лишних обращений к функцие
        default: return startByLink(bot, msg, user);
      }
    } catch (e) {
      console.log(e.message);
    }
  });

  bot.on("callback_query", async query => {
    try {
      console.log(query.data);
      const user = (await readUser(query.from.id)).data;
      if (!user) return bot.sendMessage(query.from.id, "Сталася помилка");
      switch (query.data) {
        case QUERY.WHO_MY_SANTA: return whoMySecretSanta(bot, user);
        case QUERY.BUY_YES: return actionWhoMySecretSanta(bot, user);
        case QUERY.CHANGE_BUDGET: return changeBudgetRoom(bot, user);
        case QUERY.CHANGE_NAME: return changeUserNameRoom(bot, user);
        case QUERY.LIST_PARTICIPANTS: return showParticipantsList(bot, user);
        case QUERY.SHUFFLE: return shuffleRoom(bot, user);
        case QUERY.START_SHUFFLE: return shuffleRoomAction(bot, user);
        case QUERY.EXIT_ROOM: return exitRoomAction(bot, user);
        case QUERY.DENIED_ACTION: return deniedAction(bot, user);
      }
      if (query.data.startsWith("room ")) {
        const roomId = query.data.split(" ")[1];
        return joinUserToRoom(bot, query, roomId);
      }
    } catch (e) {
      console.log(e.message);
    }
  });
}

module.exports = startBot;
