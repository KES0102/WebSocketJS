//let Datastore = require("nedb"); //Модуль из пакета

function startWebSocket(wsServer, Datastore_2) {
  console.log("Работае начало WebSocket");

  console.log(
    "Работает функция startWebSocket import модуля с сокетом прошел!!!!!!!!!!!!!!!",
  );
  //console.log(wsServer);
  let mapClients = new Map();
  let clients = {};

  const dbChats = new Datastore_2({ filename: "chats" });
  dbChats.loadDatabase();

  wsServer.on("connection", onConnect);

  // Событие подк-ия клиента и дальше все события вешает на клиента
  function onConnect(wsClient, req) {
    console.log("Подключился клиент, сервер вешает обработчики на него");
    //console.log("Сокетов всего" + Object.keys(clients).length);
    wsClient.send(JSON.stringify({ sms: "Ответ от сервера: клиент у меня" }));
    // Отключение клиента
    wsClient.on("close", function (e) {
      console.log("User out");
      for (let user of Object.entries(clients)) {
        if (user[1] == wsClient) {
          delete clients[user[0]];
        }
      }
      //console.log(mapClients.size);
      //console.log(e);
    });

    wsClient.on("error", function (event) {
      console.log("Ошибка в webSocket-on.error: " + event);
    });

    // Сообщение от клиента
    wsClient.on("message", function (message, isBin) {
      try {
        const jsonMessage = JSON.parse(message);

        switch (jsonMessage.action) {
          //Прием Автоматического сообщения после регистрации
          case "wsAdd":
            console.log("Подключился: " + jsonMessage.name);
            clients[jsonMessage.name] = wsClient;
            console.log(Object.keys(clients).length);
            break;

          //Прием сообщения для передачи от клиента клиенту
          case "sendMessage":
            // Запись SMS в DB отправителю
            console.log("Сервер получил сообщение: " + jsonMessage.nik1);
            dbChats.loadDatabase();
            dbChats.find({ nik1: jsonMessage.nik1 }, function (err, docs) {
              console.log(
                `Сообщение от ${jsonMessage.nik1} для ${jsonMessage.nik2}`,
              );

              docs[0].users[jsonMessage.nik2].push([
                Date.now(),
                jsonMessage.message,
              ]);
              dbChats.update({ nik1: jsonMessage.nik1 }, docs[0]);

              // Отправка SMS по WebSocket
              //console.log(jsonMessage.user2, clients);
              clients[jsonMessage.nik2].send(
                JSON.stringify({
                  nik2: jsonMessage.nik1,
                  message: jsonMessage.message,
                }),
              );
            });

            //dbChats.

            //mapClients.get(jsonMessage.recipient).send(jsonMessage.data);
            break;

          case "PING":
            setTimeout(function () {
              wsClient.send("PONG");
            }, 2000);
            break;

          default:
            console.log("HZ");
            break;
        }
      } catch (error) {
        console.log("ERROR!!!", error);
      }
      //console.log(mapClients.size);
    });
  }
}
module.exports = { startWebSocket };
