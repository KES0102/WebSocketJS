let db = null;

// Загрузка DB
function loadNeDB(Datastore) {
  db = new Datastore({ filename: "users" });
  db.loadDatabase();
  db.ensureIndex({ fieldName: "nik" });
  console.log("okModuleLogIn");
}

// Тут проверкка nik a-z, 0-1, _
function chekUser(nikUser, res) {
  if (nikUser.match(/\W/)) {
    res.send("!w");
    return;
  } else res.send("Ok");
}

// Проверка nik и password - авторизация
function autorization(body, res) {
  console.log(body);
  db.find({ ["nik"]: body["nik"] }, (err, docs) => {
    console.log(docs);
    if (docs.length == 0) {
      return res.send("-1");
    }
    if (docs[0]["nik"] == body.nik && docs[0].password == body.password) {
      console.log("Ok");
      res.send("1");
    } else {
      console.log("Not");
      res.send("0");
    }
  });
}

//module.exports = { loadNeDB, chekUser };

// Функция возвращвет nik первых 10 записей,
// далее ее поменять на выборку текущих чатов для  любого user
function getTenUserNik(resolve) {
  const nikUsers = [];
  db.loadDatabase();
  setTimeout(start, 100);
  function start() {
    db.find({}, (err, docs) => {
      console.log("getTenUserNik docs: " + docs);
      console.log("getTenUserNik err: " + err);
      docs.forEach((element) => nikUsers.push(element.nik));
      resolve(nikUsers);
    });
  }

  //return nikUsers;
}
module.exports={getTenUserNik, autorization, chekUser, loadNeDB}