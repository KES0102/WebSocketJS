let db = null;

// Загрузка DB
function loadNeDB(Datastore) {
  db = new Datastore({ filename: "users" });
  db.loadDatabase();
  console.log("okModuleRegistr");
}

// Добавление User
function createUser(nik, password, res) {
  /* db.find({ nic: nic }, (err, docs) => {
    if (docs.length == 0) {
      db.insert({ nik: nic, password: password });
      res.redirect("/");
    } else {
      res.send("такой nik существует");
    }
  }); */
  db.insert({ nik: nik, password: password });
  db.find({ nik: nik }, (err, docs) => {
    docs.length == 1 ? res.send("true") : res.send("false");
  });
}

// Тут проверкка nik a-z, 0-1, _ и затем на уникальность
function chekUser(nikUser, res) {
  if (nikUser.match(/\W/)) {
    res.send("!w");
    return;
  }
  console.log(nikUser);
  db.find({ nik: nikUser }, (_, docs) => {
    console.log(docs.length);
    if (docs.length == 0) {
      res.send(true);
    } else {
      res.send(false);
    }
  });
}

module.exports = { loadNeDB, createUser, chekUser };