"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email: string; password: string }) => {
    setError(null);
    setLoading(true);

    // NextAuth's signIn() posts credentials to /api/auth/callback/credentials
    // `redirect: false` lets us handle invalid credentials cleanly inside this page
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#001529",
        padding: 16,
      }}
    >
      <Card style={{ width: 400, borderRadius: 10 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0 }}>
            🏥 LiefCare
          </Title>
          <Text type="secondary">Less Hassle. More Care.</Text>
        </div>

        {error && (
          <Alert type="error" title={error} style={{ marginBottom: 16 }} />
        )}

        <Form layout="vertical" onFinish={onFinish} onValuesChange={() => error && setError(null)}>
          <Form.Item
            label="Staff Email"
            name="email"
            rules={[{ required: true, message: "Please enter your email" }]}
          >
            <Input prefix={<MailOutlined />} placeholder="sarah@lief.care" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please enter your password" }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="password123" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block loading={loading}>
            Sign In
          </Button>
        </Form>

        <div
          style={{
            marginTop: 20,
            padding: 12,
            background: "#f5f5f5",
            borderRadius: 6,
            fontSize: 12,
            color: "#555",
          }}
        >
          <div><strong>Demo Accounts</strong> (password: <code>password123</code>):</div>
          <div>• Manager: <code>sarah@lief.care</code> (can log &amp; sign off)</div>
          <div>• Support: <code>alex@lief.care</code> (can log only)</div>
        </div>
      </Card>
    </div>
  );
}
