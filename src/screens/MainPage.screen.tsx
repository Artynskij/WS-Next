"use client";
import { useState } from "react";

import {
    Button,
    Modal,
    Input,
    Form,
    message,
    Layout,
    Typography,
    Card,
    Select,
    Radio,
    Space,
    Tag,
    RadioChangeEvent,
} from "antd";
import {
    UserOutlined,
    LoginOutlined,
    PlusOutlined,
    TeamOutlined,
} from "@ant-design/icons";
import { ROUTES } from "../lib/config/routes";
import { useRouter } from "next/navigation";

const { Title, Paragraph } = Typography;
const { Content } = Layout;
const { Option } = Select;

// Предопределенные комнаты
const DEFAULT_ROOMS = [
    { id: "general", name: "Общий чат", users: 15 },
    { id: "games", name: "Игры", users: 8 },
    { id: "music", name: "Музыка", users: 12 },
    { id: "movies", name: "Фильмы", users: 6 },
    { id: "tech", name: "Технологии", users: 20 },
];

export const MainPageScreen = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [roomType, setRoomType] = useState<"existing" | "new">("existing");
    const [selectedRoom, setSelectedRoom] = useState<string>("");
    const [newRoomName, setNewRoomName] = useState("");
    const [form] = Form.useForm();
    const router = useRouter();

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
        setRoomType("existing");
        setSelectedRoom("");
        setNewRoomName("");
    };

    const handleJoinChat = async (values: { username: string }) => {
        setLoading(true);

        try {
            // Валидация имени пользователя
            if (!values.username.trim()) {
                message.error("Пожалуйста, введите ваше имя");
                return;
            }

            if (values.username.trim().length < 2) {
                message.error("Имя должно содержать минимум 2 символа");
                return;
            }

            // Валидация комнаты
            let roomId: string;
            let roomName: string;

            if (roomType === "existing") {
                if (!selectedRoom) {
                    message.error("Пожалуйста, выберите комнату");
                    return;
                }
                roomId = selectedRoom;
                roomName =
                    DEFAULT_ROOMS.find((room) => room.id === selectedRoom)
                        ?.name || selectedRoom;
            } else {
                if (!newRoomName.trim()) {
                    message.error("Пожалуйста, введите название комнаты");
                    return;
                }
                if (newRoomName.trim().length < 2) {
                    message.error(
                        "Название комнаты должно содержать минимум 2 символа"
                    );
                    return;
                }
                roomId = newRoomName.trim().toLowerCase().replace(/\s+/g, "-");
                roomName = newRoomName.trim();
            }

            // Здесь может быть API запрос для создания/подключения к комнате
            await new Promise((resolve) => setTimeout(resolve, 1000));

            // Сохраняем данные в localStorage
            localStorage.setItem("username", values.username.trim());
            localStorage.setItem("roomId", roomId);
            localStorage.setItem("roomName", roomName);

            // Перенаправляем на страницу чата
            router.push(ROUTES.socket.chat(roomId));

            message.success(`Добро пожаловать в комнату "${roomName}"!`);
        } catch (error) {
            console.log(error);
            message.error("Произошла ошибка при подключении к чату");
        } finally {
            setLoading(false);
        }
    };

    const handleRoomTypeChange = (e: RadioChangeEvent) => {
        setRoomType(e.target.value);
        setSelectedRoom("");
        setNewRoomName("");
    };

    return (
        <Layout
            style={{
                minHeight: "100vh",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }}
        >
            <Content
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "20px",
                }}
            >
                <Card
                    style={{
                        maxWidth: 500,
                        width: "100%",
                        textAlign: "center",
                        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
                        border: "none",
                        borderRadius: 12,
                    }}
                >
                    <div style={{ padding: "40px 20px" }}>
                        <Title
                            level={2}
                            style={{ color: "#1890ff", marginBottom: 16 }}
                        >
                            🗨️ Чат Комната
                        </Title>

                        <Paragraph
                            style={{
                                fontSize: "16px",
                                color: "#666",
                                marginBottom: 32,
                            }}
                        >
                            Присоединяйтесь к чат-комнате и общайтесь в реальном
                            времени с другими участниками
                        </Paragraph>

                        <Button
                            type="primary"
                            size="large"
                            icon={<LoginOutlined />}
                            onClick={showModal}
                            style={{
                                height: "50px",
                                fontSize: "16px",
                                borderRadius: "8px",
                                background:
                                    "linear-gradient(135deg, #1890ff 0%, #722ed1 100%)",
                                border: "none",
                                padding: "0 40px",
                            }}
                        >
                            Подключиться к комнате
                        </Button>
                    </div>
                </Card>

                <Modal
                    title={
                        <div
                            style={{
                                textAlign: "center",
                                fontSize: "18px",
                                fontWeight: "bold",
                            }}
                        >
                            <UserOutlined
                                style={{ marginRight: 8, color: "#1890ff" }}
                            />
                            Вход в чат-комнату
                        </div>
                    }
                    open={isModalVisible}
                    onCancel={handleCancel}
                    footer={null}
                    centered
                    width={500}
                >
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleJoinChat}
                        style={{ marginTop: 24 }}
                    >
                        <Form.Item
                            name="username"
                            label="Ваше имя"
                            rules={[
                                {
                                    required: true,
                                    message: "Пожалуйста, введите ваше имя",
                                },
                                {
                                    min: 2,
                                    message:
                                        "Имя должно содержать минимум 2 символа",
                                },
                                {
                                    max: 20,
                                    message:
                                        "Имя не должно превышать 20 символов",
                                },
                            ]}
                        >
                            <Input
                                size="large"
                                placeholder="Введите ваше имя"
                                prefix={<UserOutlined />}
                                autoComplete="off"
                            />
                        </Form.Item>

                        <Form.Item label="Выберите комнату">
                            <Radio.Group
                                value={roomType}
                                onChange={handleRoomTypeChange}
                                style={{ width: "100%" }}
                            >
                                <Space
                                    direction="vertical"
                                    style={{ width: "100%" }}
                                >
                                    <Radio value="existing">
                                        <Space>
                                            <TeamOutlined />
                                            Выбрать существующую комнату
                                        </Space>
                                    </Radio>

                                    {roomType === "existing" && (
                                        <div
                                            style={{
                                                marginLeft: 24,
                                                marginTop: 8,
                                            }}
                                        >
                                            <Select
                                                value={selectedRoom}
                                                onChange={setSelectedRoom}
                                                placeholder="Выберите комнату..."
                                                style={{ width: "100%" }}
                                                size="large"
                                            >
                                                {DEFAULT_ROOMS.map((room) => (
                                                    <Option
                                                        key={room.id}
                                                        value={room.id}
                                                    >
                                                        <Space>
                                                            <span>
                                                                {room.name}
                                                            </span>
                                                            <Tag color="blue">
                                                                {room.users}{" "}
                                                                участников
                                                            </Tag>
                                                        </Space>
                                                    </Option>
                                                ))}
                                            </Select>
                                        </div>
                                    )}

                                    <Radio value="new">
                                        <Space>
                                            <PlusOutlined />
                                            Создать новую комнату
                                        </Space>
                                    </Radio>

                                    {roomType === "new" && (
                                        <div
                                            style={{
                                                marginLeft: 24,
                                                marginTop: 8,
                                            }}
                                        >
                                            <Input
                                                value={newRoomName}
                                                onChange={(e) =>
                                                    setNewRoomName(
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Введите название новой комнаты..."
                                                size="large"
                                                maxLength={30}
                                            />
                                            <div
                                                style={{
                                                    fontSize: "12px",
                                                    color: "#999",
                                                    marginTop: 4,
                                                }}
                                            >
                                                Максимум 30 символов
                                            </div>
                                        </div>
                                    )}
                                </Space>
                            </Radio.Group>
                        </Form.Item>

                        <Form.Item style={{ marginBottom: 0, marginTop: 32 }}>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
                                size="large"
                                style={{
                                    background:
                                        "linear-gradient(135deg, #1890ff 0%, #722ed1 100%)",
                                    border: "none",
                                    borderRadius: "6px",
                                }}
                            >
                                {loading
                                    ? roomType === "new"
                                        ? "Создание комнаты..."
                                        : "Подключение..."
                                    : roomType === "new"
                                    ? "Создать комнату и войти"
                                    : "Войти в комнату"}
                            </Button>
                        </Form.Item>
                    </Form>
                </Modal>
            </Content>
        </Layout>
    );
};
