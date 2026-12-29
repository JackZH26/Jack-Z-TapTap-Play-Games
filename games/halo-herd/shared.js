import { Lobby } from './rooms.js'

const lobby = new Lobby()

self.onconnect = ({ ports: [port] }) => {
  port.onmessage = (e) => port.postMessage(lobby.handle(port, e.data, performance.now()))
}

setInterval(() => lobby.advance(performance.now()), 1000 / 30)
