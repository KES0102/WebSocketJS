// Socket создание
const myWs = new WebSocket('ws://localhost:9000');
// Открытие Socket
myWs.onopen = function () {
  console.log('connect');
  
  myWs.send( JSON.stringify({
    action: 'wsAdd', 
    name: getCookie("name"),
    password: getCookie("password")
  }) )
  
};
// Сообщение от сервера
myWs.onmessage = function (message) {
  console.log(message);
};
//
function wsSendEcho(value) {
  myWs.send(JSON.stringify({action: 'ECHO', data: value.toString()}));
}
//
function wsSendPing() {
  myWs.send(JSON.stringify({action: 'PING'}));
}


console.log(document.cookie)

// возвращает куки с указанным name,
// или undefined, если ничего не найдено
function getCookie(name) {
  let matches = document.cookie.match(new RegExp(
    "(?:^|; )" + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + "=([^;]*)"
  ));
  return matches ? decodeURIComponent(matches[1]) : undefined;
}