const dataFormater = require("../utils/dataFormater");

const fs = require("fs").promises;

const PATH = {
  errors: "/errors/errorsLogs.json"
};

const filePath = process.mainModule.path + PATH.errors;

const writeError = async (user, functionName, err) => {
  try {
    const jsonData = await fs.readFile(filePath, "utf-8");
    const errors = JSON.parse(jsonData);
    const errorObject = {
      username: user.username,
      functionName,
      error: err.message,
      action: user.action,
      createdAt: dataFormater()
    };
    errors.push(errorObject);
    await fs.writeFile(filePath, JSON.stringify(errors), "utf-8");
  } catch (e) {
    console.log(e.message);
  }
};

const errorFormater = async (bot, user, functionName, err) => {
  try {
    console.error(err);
    await writeError(user, functionName, err);
    await bot.sendMessage(
      user.id,
      "Сталася помилка під час обробки вашого запиту. Будь ласка, спробуйте знову."
    );
  } catch (e) {
    console.log(e);
  }
};

module.exports = {
  writeError,
  errorFormater
};