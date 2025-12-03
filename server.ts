import { parse } from "node:url";
import {
    createServer,
    Server,
    IncomingMessage,
    ServerResponse,
} from "node:http";
import next from "next";
import { WebSocket, WebSocketServer } from "ws";
import { Socket } from "node:net";

const nextApp = next({ dev: process.env.NODE_ENV !== "production" });
const handle = nextApp.getRequestHandler();
// const clients: Set<WebSocket> = new Set();
const rooms: Map<string, Set<WebSocket>> = new Map();
nextApp.prepare().then(() => {
    const server: Server = createServer(
        (req: IncomingMessage, res: ServerResponse) => {
            handle(req, res, parse(req.url || "", true));
        }
    );

    const wss = new WebSocketServer({ noServer: true });

    wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
        const { query } = parse(req.url || "", true);
        const roomId = query.roomId as string;
        const username = query.username as string;
        if (!roomId) {
            ws.close(1008, "Room ID required");
            return;
        }
        // Создаем комнату если не существует
        if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
        }
        const room = rooms.get(roomId)!;
        room.add(ws);
        // clients.add(ws);
        console.log(
            `User ${username} joined room ${roomId}. Users in room: ${room.size}`
        );
        // Отправляем сообщение о подключении нового пользователя
        const joinMessage = {
            type: "user_joined",
            username,
            timestamp: new Date().toISOString(),
            roomUsers: room.size,
        };
        broadcastToRoom(roomId, JSON.stringify(joinMessage), ws);
        ws.on("message", (message: Buffer) => {
            try {
                const messageStr = message.toString();

                // Обрабатываем ping отдельно
                if (messageStr === `{"event":"ping"}`) {
                    return;
                }

                const parsedMessage = JSON.parse(messageStr);

                // Формируем полное сообщение с данными пользователя
                const fullMessage = {
                    ...parsedMessage,
                    username,
                    roomId,
                    timestamp: new Date().toISOString(),
                    messageId: Date.now().toString(),
                };

                // Рассылаем сообщение всем в комнате
                broadcastToRoom(roomId, JSON.stringify(fullMessage));
            } catch (error) {
                console.error("Error parsing message:", error);
            }
        });

        ws.on("close", () => {
            room.delete(ws);
            console.log(
                `User ${username} left room ${roomId}. Users in room: ${room.size}`
            );

            // Отправляем сообщение о выходе пользователя
            const leaveMessage = {
                type: "user_left",
                username,
                timestamp: new Date().toISOString(),
                roomUsers: room.size,
            };

            broadcastToRoom(roomId, JSON.stringify(leaveMessage));

            // Удаляем комнату если пустая
            if (room.size === 0) {
                rooms.delete(roomId);
                console.log(`Room ${roomId} deleted (empty)`);
            }
        });
        ws.on("error", (error) => {
            console.error("WebSocket error:", error);
        });
    });

    server.on(
        "upgrade",
        (req: IncomingMessage, socket: Socket, head: Buffer) => {
            const { pathname } = parse(req.url || "/", true);

            if (pathname === "/_next/webpack-hmr") {
                nextApp.getUpgradeHandler()(req, socket, head);
            }

            if (pathname === "/api/ws") {
                wss.handleUpgrade(req, socket, head, (ws) => {
                    wss.emit("connection", ws, req);
                });
            }
        }
    );
    server.on(
        "upgrade",
        (req: IncomingMessage, socket: Socket, head: Buffer) => {
            const { pathname } = parse(req.url || "/", true);

            if (pathname === "/_next/webpack-hmr") {
                nextApp.getUpgradeHandler()(req, socket, head);
            }

            if (pathname === "/api/ws") {
                wss.handleUpgrade(req, socket, head, (ws) => {
                    wss.emit("connection", ws, req);
                });
            }
        }
    );
    // Функция для рассылки сообщений в комнате
    function broadcastToRoom(
        roomId: string,
        message: string,
        excludeWs?: WebSocket
    ) {
        const room = rooms.get(roomId);
        if (!room) return;

        room.forEach((client) => {
            if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }

    server.listen(3000);
    console.log("Server listening on port 3000");
});
