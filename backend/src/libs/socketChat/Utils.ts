/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import {
  sortBy,
  fromPairs,
  map,
  forEach,
  isNull,
  findKey,
  isUndefined
} from "lodash";
import { Socket } from "socket.io";

export const sortByKeys = (obj: any) => {
  const keys = Object.keys(obj);
  const sortedKeys = sortBy(keys);
  return fromPairs(
    map(sortedKeys, key => {
      return [key, obj[key]];
    })
  );
};

export const sendToSelf = (socket: Socket, method: any, data: any = {}) => {
  socket.emit(method, data);
};

export const _sendToSelf = (
  io: { sockets: { sockets: any } },
  socketId: any,
  method: any,
  data: any
) => {
  for (const socket of io.sockets.sockets.values()) {
    if (socket.id === socketId) {
      socket.emit(method, data);
    }
  }
};

export const sendToAllConnectedClients = (
  socket: Socket,
  method: any,
  data: any
) => {
  socket.emit(method, data);
};

export const sendToAllClientsInRoom = (
  io: any,
  room: any,
  method: any,
  data: any
) => {
  io.sockets.in(room).emit(method, data);
};

export const sendToUser = (
  socketList: any,
  userList: any,
  username: any,
  method: any,
  data: any
) => {
  let userOnline: any = null;
  forEach(userList, (v, k) => {
    if (k.toLowerCase() === username.toLowerCase()) {
      userOnline = v;
      return true;
    }
  });

  if (isNull(userOnline)) return true;

  const connectedSockets = socketList instanceof Map ? Object.fromEntries(socketList) : socketList;
  forEach(userOnline?.sockets, socket => {
    const o = findKey(connectedSockets, { id: socket });
    if (o) {
      const i = connectedSockets[o];
      if (isUndefined(i)) return true;
      i.emit(method, data);
    }
  });
};

export const sendToAllExcept = (
  io: any,
  exceptSocketId: any,
  method: any,
  data: any
) => {
  for (const socket of io.sockets.sockets.values()) {
    if (socket.id !== exceptSocketId) {
      socket.emit(method, data);
    }
  }
};

export const disconnectAllClients = (io: any) => {
  io.sockets.sockets.forEach((socket: Socket) => {
    socket.disconnect(true);
  });
};
