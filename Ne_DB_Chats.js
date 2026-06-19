let db = null;

// Загрузка DB
function loadNeDB(Datastore) {
  db = new Datastore({ filename: "chats" });
  db.loadDatabase();
  //db.ensureIndex({ fieldName: "nik1" });
  console.log("okModuleChat");
}

// созданеи структуры если надо и запись сообщения от user1 user2-му
function writeMessage(user1, user2, message) {
  let docTemp = {};
  // Если никому не отправлял вообще - создать запись в DB chats пустую
  const promise = new Promise(function (resolve, reject) {
    db.find({ ["nik1"]: user1 }, (err, docs) => {
      console.log(docs.length);
      if (docs.length == 0) {
        docTemp = {
          nik1: user1,
          users: {},
        };
        db.insert(docTemp);
        setTimeout(() => {
          resolve();
        }, 100);
        return;
      }
      resolve();
    });
  });
  promise
    .then(
      function fullFiled(rezult) {
        return new Promise(function (resolve, reject) {
          db.find({ ["nik1"]: user1 }, (err, docs) => {
            console.log("find");
            // Этому человеку не отправлял-создать пустой массив для этого человека
            if (!docs[0].users[user2]) {
              docs[0].users[user2] = [];
              db.update({ ["nik1"]: user1 }, docs[0]);
              resolve();
            } else {
              resolve();
            }
          });
        });
      },
      function reject(reject) {
        return;
      }
    )
    .then(() => {
      console.log("Второй then");
      // Записать сообщение очередное
      db.find({ ["nik1"]: user1 }, (err, docs) => {
        docs[0].users[user2].push([Date.now(), message]);
        console.log(docs[0]);
        db.update({ ["nik1"]: user1 }, docs[0]);
        console.log("После update");
      });
    });
  //new Promise()
}

// Собирает и отправляет историю переписки
function getHistoryChat(user1, user2, response) {
  Promise.all([
    new Promise((resolve, regect) => {
      getChatOne(user1, user2, resolve);
    }),
    new Promise((resolve, regect) => {
      getChatOne(user2, user1, resolve);
    }),
  ]).then((results) => {
    if (results[0] == undefined && results[1] == undefined) {
      console.log("Поймал undefined result[0] и result[1]");
      response.send("");
      return;
    } else if (results[0] == undefined) {
      console.log("Поймал undefined resolt[0]");
      response.send(results[1].sort((a, b) => a[1] - b[1]));
      return;
    } else if (results[1] == undefined) {
      console.log("Поймал undefined resolt[1]");
      response.send(results[0].sort((a, b) => a[1] - b[1]));
      return;
    }
    response.send(results[0].concat(results[1]).sort((a, b) => a[1] - b[1]));
  });
}

// Вспомогательные функции - их вызывают основнее функции
//********************************************************/

// Сортирует массив по дате, объединяет и добавляет метки
function getSortArray(arr) {}

// вызвать 2 раза меняя user1 и user2 местами
function getChatOne(user1, user2, resolve) {
  console.log("Работает getChatOne");
  db.loadDatabase();
  db.find({ nik1: user1 }, (err, docs) => {
    docs[0]?.users[user2]?.map((element) => element.unshift(user1));
    resolve(docs[0]?.users?.[user2]);
  });
}

module.exports={getHistoryChat, writeMessage, loadNeDB}