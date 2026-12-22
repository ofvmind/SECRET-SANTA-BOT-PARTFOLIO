const fs = require('fs').promises;

const PATH = {
    USERS : '/datas/users/',
    ROOMS : '/datas/rooms/',
}

const writeFiles = async (filePath, jsonObject) => {
    if(!filePath) return;
    try {
        const path = process.mainModule.path + filePath;
        const jsonString = JSON.stringify(jsonObject, null, 2);
        await fs.writeFile(path, jsonString, 'utf8');
        return { ok: true }
    } catch (err) {
        console.log(err)
    }
    return { ok: false }
}

const getFile = async (filePath = PATH.USERS) => {
    try {
        const path = process.mainModule.path + filePath;
        const data = await fs.readFile(path, 'utf8');
        const jsonObject = JSON.parse(data);
        return { ok: true, data: jsonObject };
    } catch (err) {
        console.error('Error reading JSON from file:', err);
        return { ok: false }
    }
}

const getFileUser = (userID) => getFile(PATH.USERS + userID + '.json');
const getFileRoom = (roomID) => getFile(PATH.ROOMS + roomID + '.json');

const setFileUser = (user) => writeFiles(PATH.USERS + user.id + '.json', user);
const setFileRoom = (room) => writeFiles(PATH.ROOMS + room.id + '.json', room);

const addRoomInUser = async (userID, roomID) => {
    try {
        const response =await getFileUser(userID);
        if(!response.ok) return // error
        const user = response.data;
        user.rooms.push(roomID)
        await setFileUser(user)
    } catch (err) {
        console.error('Error reading JSON from file:', err);
        return { ok: false }
    }
}

// const addUser = async (userId, roomId) => {

// }
const createUser = async (data) => {
    try {
        const user = {
            "id": data.id,
            "first_name": data.first_name,
            "last_name": data.last_name,
            "username": data.username,
            name: data.name,
            rooms : [], // Это массив с индификаторами комнат где будет участвовать этот юзер
            paymentPoint : 0, // это платные балы которые можно купить только за реальную покупку
            currentRoomId: data.currentRoomId,
            action: data.action,
            transfer: data.transfer,
            lastMessagesId: []
        
        }
        const path = process.mainModule.path + PATH.USERS + user.id + '.json';
        const jsonString = JSON.stringify(user, null, 0);
        await fs.writeFile(path, jsonString, 'utf8');
        return { ok: true }
    } catch (err) {
        console.log(err, 'fff')
    }
    return { ok: true }
}

const createRoom = async (data, roomId) => {
    const room = {
        id : roomId,
        roomName: data.roomName,
        owner: data.owner,
        budget: data.budget,
        shuffled: false,
        results : { 
            [data.id] : { // id участников комнаты это ключ обьекта
                username: data.username,
                name : data.name,
                order : data.wishes,
                whom : data.toWhomPresent, // or "id кому дарит"
            }
         }
    }
    try {
        const path = process.mainModule.path + PATH.ROOMS + room.id + '.json';
        const jsonString = JSON.stringify(room, null, 0);
        await fs.writeFile(path, jsonString, 'utf8');


        
        return { ok: true }
    } catch (err) {
        console.log(err, 'fff')
    }
    return  {ok : false}
}


// const removeUser = async (userId) => {
//     const response = await getFile();
//     if (response.ok) {
//         const file = response.data;
//         file[TYPE_USER.WORKER] = file[TYPE_USER.WORKER].filter(id => id != userId)
//         file[TYPE_USER.ADMIN] = file[TYPE_USER.ADMIN].filter(id => id != userId)

//         await writeFiles(file)
//     } else {
//         await writeFiles({
//             "owner": null,
//             "admins": [],
//             "workers": []
//         })
//     }
//     return { ok: true }
// }

const getAllUsersOneRoom = async (users) => {
    // try {
    //     const directoryPath = process.mainModule.path + '/users'; 
    //     const files = await fs.readdir(directoryPath)
    //     const results = await Promise.all(files.map(file => getFile(PATH.USERS + file) ))
    //     return {
    //         ok : true,
    //         data : results.filter(e => e.ok).map(e => e.data)
    //     }
     
    // } catch (err) {
    //     console.log(err, 'fff')
    // }
    return { ok: false }
}

const readUser = (userID) => getFile(PATH.USERS + userID + '.json')




module.exports = {
    writeFiles,
    getFile,
    addRoomInUser,
    // addUser,
    // removeUser,
    
    getAllUsersOneRoom,
    createRoom,
    createUser,
    readUser,
    getFileRoom,
    setFileRoom,
    setFileUser,
    getFileUser,
    getFileRoom

}
