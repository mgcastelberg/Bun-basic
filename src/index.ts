import index from "../public/index.html";


type WebSocketData = {
  channelId: string | null;
  xToken: string | null;
  session: Session | null;
}

type Session = {
  id: number;
  ssesionId: string;
}

const server = Bun.serve({
  port: 3100,
  routes: {
    '/': index,
    '/directo': (req) => new Response('Hello World!!!'),
  },
  fetch(req, server) {
    // recibir el channelId del query params
    const url = new URL(req.url);
    const channelId = url.searchParams.get('channelId');

    const cookies = new Bun.CookieMap(req.headers.get('cookie') || '');
    const xToken = cookies.get('X-Token');
    const sesion = cookies.get('sesion') ? JSON.parse(cookies.get('sesion') || '') : {};
    console.log({channelId,xToken, sesion});

    if (!channelId) return;
    if (!xToken) return; // validar contra validacion de tokens
    if (!sesion) return;

    server.upgrade(req, {
      data: {
        channelId: channelId,
        xToken: xToken,
        session: sesion
      },
    });

    return undefined;

    // upgrade the request to a WebSocket
    // if (server.upgrade(req)) {
    //   return; // do not return a Response
    // }
    // return new Response("Upgrade failed", { status: 500 });
  },
  websocket: {

    data: {} as WebSocketData,

    message(ws, message: string) {
      console.log({ws});
      // console.log({ws, message});
      ws.publish('general-chat', message); // send a message a toda una sala de chat
      ws.send(message); // un mesaje al cliente que emitio el mensaje 
      // ws.send(message.toUpperCase()); // un mesaje al cliente que emitio el mensaje 
    }, // a message is received
    open(ws) {
      ws.subscribe('general-chat');
      console.log('cliente conectado');
    }, // a socket is opened
    close(ws, code, message) {
      console.log('cliente desconectado');
    }, // a socket is closed
    // drain(ws) {}, // the socket is ready to receive more data
  }, // handlers
});

console.log(`Escuchando puerto ${server.url}`);