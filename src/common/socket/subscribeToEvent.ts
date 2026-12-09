import type {SocketEvents} from "@/common/constants";
import {io} from "socket.io-client";

export const subscribeToEvent = <T>(event: SocketEvents, callback: (data: T) => void) => {
    const socket = io(import.meta.env.VITE_SOCKET_URL, {
        path: "/api/1.0/ws",
        transports: ["websocket"],
    })

    socket.on(event, callback);

    return () => {
        socket.off(event, callback);
    }
}