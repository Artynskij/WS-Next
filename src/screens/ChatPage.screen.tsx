// app/chat/[roomId]/page.tsx
"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";

import {
    Layout,
    Input,
    Button,
    List,
    Avatar,
    Typography,
    Card,
    message,
    Tag,
    Divider,
    Space,
    Badge,
    Dropdown,
    InputRef,
} from "antd";
import {
    SendOutlined,
    ArrowLeftOutlined,
    TeamOutlined,
    MoreOutlined,
    ExportOutlined,
    CopyOutlined,
} from "@ant-design/icons";

const { Header, Content } = Layout;
const { TextArea } = Input;
const { Title, Text } = Typography;

interface Message {
    id: string;
    username: string;
    text: string;
    timestamp: Date;
    isSystem?: boolean;
}

interface User {
    id: string;
    username: string;
    isOnline: boolean;
}

export const ChatRoomPage = () => {
    const router = useRouter();
    const params = useParams();
    const roomId = params.name as string;

    const [username, setUsername] = useState("");
    const [roomName, setRoomName] = useState("");
    const [messageChat, setMessageChat] = useState("");
    const [messagesChat, setMessagesChat] = useState<Message[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<InputRef>(null);

    // Имитация WebSocket соединения
    useEffect(() => {
        const connectToChat = () => {
            setTimeout(() => {
                setIsConnected(true);
                message.success("Подключено к чату");

                // Имитация получения сообщений от других пользователей
                // const interval = setInterval(() => {
                //     if (Math.random() > 0.7) {
                //         const fakeUsers = [
                //             "Анна",
                //             "Михаил",
                //             "Сергей",
                //             "Ольга",
                //             "Дмитрий",
                //         ];
                //         const fakeUser =
                //             fakeUsers[
                //                 Math.floor(Math.random() * fakeUsers.length)
                //             ];

                //         const newMessage: Message = {
                //             id: Date.now().toString(),
                //             username: fakeUser,
                //             text: getRandomMessage(),
                //             timestamp: new Date(),
                //         };

                //         setMessagesChat((prev) => [...prev, newMessage]);
                //     }
                // }, 5000);

                // return () => clearInterval(interval);
            }, 1000);
        };

        connectToChat();
    }, []);

    useEffect(() => {
        // Получаем данные из localStorage
        const savedUsername = localStorage.getItem("username");
        const savedRoomId = localStorage.getItem("roomId");
        const savedRoomName = localStorage.getItem("roomName");

        if (!savedUsername || !savedRoomId) {
            message.warning("Пожалуйста, введите ваше имя и выберите комнату");
            // router.push("/");
            return;
        }

        if (savedRoomId !== roomId) {
            message.error("У вас нет доступа к этой комнате");
            // router.push("/");
            return;
        }

        setUsername(savedUsername);
        setRoomName(savedRoomName || roomId);

        // Имитация списка пользователей
        const fakeUsers: User[] = [
            { id: "1", username: savedUsername, isOnline: true },
            // { id: "2", username: "Анна", isOnline: true },
            // { id: "3", username: "Михаил", isOnline: true },
            // { id: "4", username: "Сергей", isOnline: false },
            // { id: "5", username: "Ольга", isOnline: true },
        ];
        setUsers(fakeUsers);

        // Добавляем приветственное сообщение
        setMessagesChat([
            {
                id: "1",
                username: "Система",
                text: `Добро пожаловать в комнату "${
                    savedRoomName || roomId
                }", ${savedUsername}!`,
                timestamp: new Date(),
                isSystem: true,
            },
            // {
            //     id: "2",
            //     username: "Анна",
            //     text: "Привет всем! Как дела?",
            //     timestamp: new Date(Date.now() - 300000),
            // },
            // {
            //     id: "3",
            //     username: "Михаил",
            //     text: "Привет! Всё отлично, работаю над новым проектом",
            //     timestamp: new Date(Date.now() - 240000),
            // },
        ]);

        // Фокусируем на поле ввода
        setTimeout(() => {
            inputRef.current?.focus();
        }, 500);
    }, [roomId, router]);

    useEffect(() => {
        scrollToBottom();
    }, [messagesChat]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleSendMessage = () => {
        if (!messageChat.trim()) {
            message.warning("Пожалуйста, введите сообщение");
            return;
        }

        if (!isConnected) {
            message.warning("Нет подключения к чату");
            return;
        }

        setLoading(true);

        const newMessage: Message = {
            id: Date.now().toString(),
            username,
            text: messageChat.trim(),
            timestamp: new Date(),
        };

        setMessagesChat((prev) => [...prev, newMessage]);
        setMessageChat("");
        setLoading(false);

        // Здесь будет реальная отправка сообщения через WebSocket
        console.log("Отправка сообщения:", newMessage);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleBack = () => {
        // router.push("/");
    };

    const handleCopyRoomLink = () => {
        const roomLink = `${window.location.origin}/chat/${roomId}`;
        navigator.clipboard.writeText(roomLink);
        message.success("Ссылка на комнату скопирована в буфер обмена");
    };

    const handleLeaveRoom = () => {
        message.info("Вы вышли из комнаты");
        router.push("/");
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString("ru-RU", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    // const getRandomMessage = () => {
    //     const messages = [
    //         "Привет! Как дела?",
    //         "Кто-нибудь здесь?",
    //         "Отличная погода сегодня!",
    //         "Работаю над интересным проектом",
    //         "Посоветуйте хороший фильм",
    //         "Есть новости?",
    //         "Как вам этот чат?",
    //         "Добрый день всем!",
    //     ];
    //     return messages[Math.floor(Math.random() * messages.length)];
    // };

    const getMessageColor = (msgUsername: string) => {
        if (msgUsername === "Система") return "#f5222d";
        if (msgUsername === username) return "#1890ff";

        const colors = ["#52c41a", "#fa8c16", "#722ed1", "#13c2c2", "#eb2f96"];
        const index = msgUsername.charCodeAt(0) % colors.length;
        return colors[index];
    };

    const getAvatarText = (msgUsername: string) => {
        if (msgUsername === "Система") return "S";
        return msgUsername.charAt(0).toUpperCase();
    };

    const menuItems = [
        {
            key: "copy",
            icon: <CopyOutlined />,
            label: "Копировать ссылку",
            onClick: handleCopyRoomLink,
        },
        {
            key: "leave",
            icon: <ExportOutlined />,
            label: "Покинуть комнату",
            onClick: handleLeaveRoom,
            danger: true,
        },
    ];

    const onlineUsersCount = users.filter((user) => user.isOnline).length;

    return (
        <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
            <Header
                style={{
                    background:
                        "linear-gradient(135deg, #1890ff 0%, #722ed1 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 24px",
                }}
            >
                <Space>
                    <Button
                        type="text"
                        icon={<ArrowLeftOutlined />}
                        onClick={handleBack}
                        style={{ color: "white" }}
                    >
                        Назад
                    </Button>

                    <div>
                        <Title level={4} style={{ color: "white", margin: 0 }}>
                            {roomName}
                        </Title>
                        <Text
                            style={{
                                color: "rgba(255,255,255,0.8)",
                                fontSize: "12px",
                            }}
                        >
                            Комната: {roomId}
                        </Text>
                    </div>
                </Space>

                <Space>
                    <Badge
                        status={isConnected ? "success" : "default"}
                        text={
                            <Text style={{ color: "white" }}>
                                {isConnected ? "Подключено" : "Подключение..."}
                            </Text>
                        }
                    />

                    <Dropdown
                        menu={{ items: menuItems }}
                        placement="bottomRight"
                    >
                        <Button
                            type="text"
                            icon={<MoreOutlined />}
                            style={{ color: "white" }}
                        />
                    </Dropdown>
                </Space>
            </Header>

            <Content style={{ padding: "24px", height: "calc(100vh - 64px)" }}>
                <div style={{ display: "flex", gap: "16px", height: "100%" }}>
                    {/* Основной чат */}
                    <Card
                        style={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            height: "100%",
                        }}
                        styles={{
                            body: {
                                padding: 0,
                                display: "flex",
                                flexDirection: "column",
                                height: "100%",
                            },
                        }}
                    >
                        {/* Список сообщений */}
                        <div
                            style={{
                                flex: 1,
                                overflowY: "auto",
                                padding: "16px",
                                background: "#fafafa",
                            }}
                        >
                            <List
                                dataSource={messagesChat}
                                renderItem={(msg, index) => {
                                    const showDate =
                                        index === 0 ||
                                        new Date(
                                            msg.timestamp
                                        ).toDateString() !==
                                            new Date(
                                                messagesChat[
                                                    index - 1
                                                ].timestamp
                                            ).toDateString();

                                    return (
                                        <div>
                                            {showDate && (
                                                <Divider>
                                                    <Text type="secondary">
                                                        {formatDate(
                                                            msg.timestamp
                                                        )}
                                                    </Text>
                                                </Divider>
                                            )}
                                            <List.Item
                                                style={{
                                                    border: "none",
                                                    padding: "8px 0",
                                                    background: "transparent",
                                                    borderRadius: "8px",
                                                    marginBottom: "4px",
                                                }}
                                            >
                                                <List.Item.Meta
                                                    avatar={
                                                        <Avatar
                                                            style={{
                                                                background:
                                                                    getMessageColor(
                                                                        msg.username
                                                                    ),
                                                                color: "white",
                                                            }}
                                                        >
                                                            {getAvatarText(
                                                                msg.username
                                                            )}
                                                        </Avatar>
                                                    }
                                                    title={
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                justifyContent:
                                                                    "space-between",
                                                                alignItems:
                                                                    "center",
                                                            }}
                                                        >
                                                            <Space>
                                                                <Text
                                                                    strong
                                                                    style={{
                                                                        color: getMessageColor(
                                                                            msg.username
                                                                        ),
                                                                        fontSize:
                                                                            msg.isSystem
                                                                                ? "12px"
                                                                                : "14px",
                                                                    }}
                                                                >
                                                                    {
                                                                        msg.username
                                                                    }
                                                                </Text>
                                                                {msg.username ===
                                                                    username && (
                                                                    <Tag
                                                                        color="blue"
                                                                        style={{
                                                                            fontSize:
                                                                                "10px",
                                                                            padding:
                                                                                "0 4px",
                                                                        }}
                                                                    >
                                                                        Вы
                                                                    </Tag>
                                                                )}
                                                            </Space>
                                                            <Text
                                                                type="secondary"
                                                                style={{
                                                                    fontSize:
                                                                        "12px",
                                                                }}
                                                            >
                                                                {formatTime(
                                                                    msg.timestamp
                                                                )}
                                                            </Text>
                                                        </div>
                                                    }
                                                    description={
                                                        <Text
                                                            style={{
                                                                color: msg.isSystem
                                                                    ? "#666"
                                                                    : "#000",
                                                                fontStyle:
                                                                    msg.isSystem
                                                                        ? "italic"
                                                                        : "normal",
                                                                fontSize:
                                                                    msg.isSystem
                                                                        ? "13px"
                                                                        : "14px",
                                                            }}
                                                        >
                                                            {msg.text}
                                                        </Text>
                                                    }
                                                />
                                            </List.Item>
                                        </div>
                                    );
                                }}
                            />
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Поле ввода сообщения */}
                        <div
                            style={{
                                padding: "16px",
                                borderTop: "1px solid #f0f0f0",
                                background: "white",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    gap: "8px",
                                    alignItems: "flex-end",
                                }}
                            >
                                <TextArea
                                    ref={inputRef}
                                    value={messageChat}
                                    onChange={(e) =>
                                        setMessageChat(e.target.value)
                                    }
                                    onKeyPress={handleKeyPress}
                                    placeholder="Введите ваше сообщение..."
                                    autoSize={{ minRows: 1, maxRows: 4 }}
                                    style={{ flex: 1 }}
                                    disabled={loading || !isConnected}
                                    size="large"
                                />
                                <Button
                                    type="primary"
                                    icon={<SendOutlined />}
                                    onClick={handleSendMessage}
                                    loading={loading}
                                    disabled={
                                        !messageChat.trim() || !isConnected
                                    }
                                    style={{
                                        height: "auto",
                                        marginBottom: "4px",
                                    }}
                                    size="large"
                                >
                                    Отправить
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Список пользователей */}
                    <Card
                        title={
                            <Space>
                                <TeamOutlined />
                                Участники
                                <Tag color="green">
                                    {onlineUsersCount} онлайн
                                </Tag>
                            </Space>
                        }
                        style={{ width: 250 }}
                    >
                        <List
                            dataSource={users}
                            renderItem={(user) => (
                                <List.Item>
                                    <List.Item.Meta
                                        avatar={
                                            <Badge
                                                dot
                                                color={
                                                    user.isOnline
                                                        ? "green"
                                                        : "red"
                                                }
                                                offset={[-2, 24]}
                                            >
                                                <Avatar
                                                    size="small"
                                                    style={{
                                                        background:
                                                            getMessageColor(
                                                                user.username
                                                            ),
                                                    }}
                                                >
                                                    {getAvatarText(
                                                        user.username
                                                    )}
                                                </Avatar>
                                            </Badge>
                                        }
                                        title={
                                            <Text
                                                strong={
                                                    user.username === username
                                                }
                                                style={{
                                                    color:
                                                        user.username ===
                                                        username
                                                            ? "#1890ff"
                                                            : "inherit",
                                                }}
                                            >
                                                {user.username}
                                                {user.username === username &&
                                                    " (Вы)"}
                                            </Text>
                                        }
                                        description={
                                            <Text
                                                type="secondary"
                                                style={{ fontSize: "12px" }}
                                            >
                                                {user.isOnline
                                                    ? "online"
                                                    : "offline"}
                                            </Text>
                                        }
                                    />
                                </List.Item>
                            )}
                        />
                    </Card>
                </div>
            </Content>
        </Layout>
    );
};
