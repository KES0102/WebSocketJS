let http,
  express,
  WebSocket,
  myNeDB_Registr,
  myNeDB_LogIn,
  myNeDB_Chats,
  Datastore_1,
  Datastore_2,
  Datastore_3,
  expressServer,
  server,
  port,
  wsServer,
  urlencodedParser,
  mapBDusers,
  handlebars;

init();
function init() {
  http = require("http");
  express = require("express");
  expressServer = express();

  // Handlebars
  handlebars = require("express-handlebars");
  expressServer.engine(
    "handlebars",
    handlebars.engine({ defaultLayout: "main" }),
  );
  expressServer.set("views", "./views");
  expressServer.set("view engine", "handlebars");

  WebSocket = require("ws");

  myNeDB_Registr = require("./Ne_DB_Registr.js"); //Мой модуль для работы с NeDB
  myNeDB_LogIn = require("./Ne_DB_LogIn.js");
  myNeDB_Chats = require("./Ne_DB_Chats.js");

  Datastore_1 = require("nedb"); //Модуль из пакета
  Datastore_2 = require("nedb"); // Для передачи  в мой модуль с WebSocket
  Datastore_3 = require("nedb"); // Для передачи  в мой модуль с WebSocket
  myNeDB_Registr.loadNeDB(Datastore_1);
  myNeDB_LogIn.loadNeDB(Datastore_1);
  myNeDB_Chats.loadNeDB(Datastore_2);

  // console.log(__dirname);
  // console.log(11111);
  expressServer.use(express.static(__dirname + "/public"));

  //const host = '127.0.0.1'; 192.168.1.100

  //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  port = 8080;
  server = http.createServer(expressServer);
  server.listen(port, () =>
    console.log(`Express on http server start na ${port} port`),
  );
  try {
    wsServer = new WebSocket.Server({ server: server });
    console.log("Сокет создался catch не сработал");
  } catch (error) {
    console.log(error);
  }

  console.log(55);
  console.log(server.address().port);
  console.log(process.env.PORT);

  //wsServer = new WebSocket("ws://host1880467.hostland.pro/");

  urlencodedParser = express.urlencoded({ extended: false });

  mapBDusers = new Map();
  mapBDusers
    .set("Dgek", "01021989")
    .set("Anna", "02051989")
    .set("Gost", "0000");
}

// WEB SOCKET Подключение клиента ( Другой файл )----------------------------------------------------
require("./codeWebSocket.js").startWebSocket(wsServer, Datastore_3);
console.log(`WebSocket Server starting on ${port} port`);

// Express Сервер--------------------------------------------------------------------
// GET '/'-----------------------------------------
expressServer.get("/", (req, res) => {
  res.setHeader("Set-Cookie", ["name=xxxx", "password=0000"]);
  res.sendFile(__dirname + "/src/logIn.html");
});

// GET '/registartion' страница для регистрации
expressServer.get("/registartion", (req, res) => {
  res.sendFile(__dirname + "/src/registration.html");
});

// POST '/loginValidationInput'---------------------
expressServer.post("/loginValidationInput", async (req, res) => {
  //console.log(req.headers.accept);
  const buffer = [];
  for await (const chunk of req) {
    buffer.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(buffer).toString());
  //console.log(body);

  myNeDB_LogIn.chekUser(body.nik, res);

  //es.send(body);
  //myNeDB_Registr.chekUser(body.nik, res);
});

// POST '/login'
expressServer.post("/login", async (req, res) => {
  //console.log("form2");
  const buffer = [];
  for await (const chunk of req) {
    buffer.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(buffer).toString());
  myNeDB_LogIn.autorization(body, res);
});

// POST '/registration'------------------------------
expressServer.post(
  "/registration",
  async (req, res) => {
    //console.log(req.headers.accept);
    const buffer = [];
    for await (const chunk of req) {
      buffer.push(chunk);
    }
    const formUser = JSON.parse(Buffer.concat(buffer).toString());
    //console.log(body);
    //let ormUser = req.body; //formData хранит логин пароль из формы клиента
    //let result = "defoult";
    myNeDB_Registr.createUser(formUser.nik, formUser.password, res);
    //console.log("Сообщение от fetch: " + body.nik);
    //myNeDB.chekUser(body.nik, res);
    //console.log(resultChek);
    //res.send("Я сервер получил от клиента смс: " + body.nik);
  },

  //res.send(formData.nik);
  /* if (mapBDusers.get(formData.login) == formData.password) {
    
  //mapClients.set(jsonMessage.login, wsClient);
  //wsClient.send(__dirname+"\\src\\Chat.html")
  //console.log(formData);
  formData.login == "Dgek"
  ? res.sendFile(__dirname + "/src/chatDgek.html")
  : res.sendFile(__dirname + "/src/chatAnna.html");
  } else {
    // res.sendFile(__dirname + "\\src\\index.html");
  res.redirect("/");
  } */
);

// POST '/registrationValidationInput' retch()
expressServer.post("/registrationValidationInput", async (req, res) => {
  //console.log(req.headers.accept);
  const buffer = [];
  for await (const chunk of req) {
    buffer.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(buffer).toString());
  //console.log("Сообщение от fetch: " + body.nik);
  myNeDB_Registr.chekUser(body.nik, res);
  //console.log(resultChek);
  //res.send("Я сервер получил от клиента смс: " + body.nik);
});
//Обслуживание по адресам
// http://0069df60f008:3000, http://127.0.0.1:3000, http://172.17.0.44:3000
//

// POST '/chat' от формы вернет страницу
expressServer.post("/chat", urlencodedParser, (req, res) => {
  //console.log("/chat");

  const promiseTenUsers = new Promise((resolve, reject) => {
    myNeDB_LogIn.getTenUserNik(resolve);
  }).then((result) => {
    res.render("chat.handlebars", {
      ["niks"]: result,
      nik: req.body.nik,
      port: "QQQ" + server.address().port,
      layout: false,
    });
  });
});

// Возвращает чат для user1  и user2 ч/з fetch
expressServer.post("/getChat", async (req, res) => {
  const buffer = [];
  for await (const chunk of req) {
    buffer.push(chunk);
  }

  const body = JSON.parse(Buffer.concat(buffer).toString());
  console.log("Сервер получил запрос на выдачу истории от: " + body.user1);
  myNeDB_Chats.getHistoryChat(body.user1, body.user2, res);

  /* myNeDB_Chats.writeMessage(body.user1, body.user2, "hello1")
  res.send(body.user1 + ", " + body.user2); */
  //res.send(historyChat);
});
