export const ROUTES = {
    socket: {
        chat: (name: string) => `/socket/chat/${name}`,
        tick: "/socket/tick",
    },
};
