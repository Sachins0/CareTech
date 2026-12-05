// 'use client' is REQUIRED here because:
// 1. Ant Design's Layout/Menu components use browser APIs internally
// 2. We'll add onClick handlers (interactivity = client only)
"use client";

// We import specific components from antd — only what we need.
// In LiefCare, you NEVER import from a barrel: import antd from 'antd' ❌
// Always import from the specific path like below ✅
import { Layout, Menu, Typography, Badge, Avatar, Button, Spin, Alert, Tag } from "antd";
import { signOut, useSession } from "next-auth/react";

// Next.js built-in Link — smarter than a plain <a> tag.
// It prefetches the destination page in the background = instant navigation.
import Link from "next/link";
import {
  HomeOutlined,
  TeamOutlined,
  MedicineBoxOutlined,
  WarningOutlined,
  BellOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useQuery } from "@apollo/client/react";
import { GET_HOMES } from "@/gql_queries/homes";

// Destructure the sub-components from Layout.
// Ant Design uses this "compound component" pattern a lot.
const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

// --- DATA ---
// In TypeScript, we define the SHAPE of our data with an interface.
// This tells TypeScript: "every CareHome object MUST have these exact fields"
interface CareHome {
  id: string;
  name: string;
  location: string;
  youngPersonsCount: number;
  status: "active" | "review" | "inspection"; // only these 3 strings are allowed
  incidents: { id: string; status: string }[];
}

// Map status → Ant Design Badge colour
// Badge is the coloured dot/pill you see in dashboards
const STATUS_COLOUR: Record<CareHome["status"], string> = {
  active:     "green",
  review:     "orange",
  inspection: "red",
};

// --- THE PAGE COMPONENT ---
// This is a default export — Next.js requires this for page files.
export default function DashboardPage() {
  const { data: session } = useSession();
  const {data, loading, error} = useQuery<{homes: CareHome[]}>(GET_HOMES);
  const homes = data?.homes ?? [];
  const openIncidentsCount = homes.reduce(
    (sum, h) => sum + h.incidents.filter((inc) => inc.status === "open").length,
    0
  );
  return (
    // Layout is the outermost Ant Design container.
    // `style={{ minHeight: "100vh" }}` makes it fill the full screen height.
    <Layout style={{ minHeight: "100vh" }}>

      {/* SIDEBAR — fixed left panel */}
      <Sider
        width={220}
        style={{ background: "#001529" }} // LiefCare dark navy sidebar
      >
        {/* Logo area */}
        <div style={{ padding: "24px 16px", borderBottom: "1px solid #0d2a45" }}>
          <Title level={4} style={{ color: "#fff", margin: 0 }}>
            🏥 LiefCare
          </Title>
          <Text style={{ color: "#8c9db5", fontSize: 11 }}>Care Management</Text>
        </div>

        {/* Navigation Menu */}
        {/* defaultSelectedKeys — which item is highlighted on first load */}
        {/* theme="dark" — white text on dark background */}
        <Menu
          theme="dark"
          mode="inline"
          defaultSelectedKeys={["homes"]}
          items={[
            { key: "homes",      icon: <HomeOutlined />,         label: "Care Homes" },
            { key: "young-persons", icon: <TeamOutlined />,      label: "Young Persons" },
            { key: "medication", icon: <MedicineBoxOutlined />,  label: "Medication" },
            { key: "incidents",  icon: <WarningOutlined />,      label: "Incidents" },
          ]}
        />
      </Sider>

      {/* RIGHT SIDE — header + main content */}
      <Layout>

        {/* HEADER BAR */}
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Title level={5} style={{ margin: 0 }}>
            Care Homes Overview
          </Title>

          {/* Right side of header: notification bell + logged-in staff + sign out */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Badge count={3} size="small">
              <BellOutlined style={{ fontSize: 18, cursor: "pointer" }} />
            </Badge>
            <Avatar icon={<UserOutlined />} style={{ background: "#1677ff" }} />
            {session?.user && (
              <>
                <Text strong>{session.user.name}</Text>
                <Tag color={session.user.role === "manager" ? "purple" : "blue"}>
                  {session.user.role}
                </Tag>
                <Button size="small" onClick={() => signOut({ callbackUrl: "/login" })}>
                  Sign Out
                </Button>
              </>
            )}
          </div>
        </Header>

        {/* MAIN CONTENT AREA */}
        <Content style={{ padding: 24 }}>

          {/* Summary row: 3 stat cards at the top */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
            <StatCard label="Total Homes"    value={homes.length}  colour="#1677ff" />
            <StatCard label="Young Persons"  value={homes.reduce((sum, h) => sum + h.youngPersonsCount, 0)} colour="#52c41a" />
            <StatCard label="Open Incidents" value={openIncidentsCount}  colour="#ff4d4f" />
          </div>

          {/* Care Homes list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* .map() turns each CareHome object into a HomeCard component */}
            {loading ? (
              <Spin size="large"/>
            ): error ? (
              <Alert type="error" message = {error.message}/>
            ): (
              homes.map((home) => <HomeCard key={home.id} home={home}/>)
            )}
          </div>

        </Content>
      </Layout>
    </Layout>
  );
}

// --- SUB-COMPONENTS ---
// Small, reusable components defined in the same file for now.
// In a real project, these would live in their own files under /components

interface StatCardProps{
  label: string; 
  value: number; 
  colour: string;
}

// StatCard: the blue/green/red summary boxes at the top
function StatCard({ label, value, colour }: StatCardProps) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 8,
        padding: "20px 24px",
        borderLeft: `4px solid ${colour}`,
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
      }}
    >
      <Text style={{ color: "#666", fontSize: 13 }}>{label}</Text>
      <div style={{ fontSize: 32, fontWeight: 700, color: colour, lineHeight: 1.2 }}>
        {value}
      </div>
    </div>
  );
}

interface HomeCardProps{
  home: CareHome;
  onView? : () => void;
  highlight? : boolean;
}

// HomeCard: one row per care home
function HomeCard({ home, onView} : HomeCardProps) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 8,
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
      }}
    >
      <div>
        <Text strong style={{ fontSize: 15 }}>{home.name}</Text>
        <div style={{ color: "#666", fontSize: 13 }}>{home.location}</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{home.youngPersonsCount}</div>
          <Text style={{ fontSize: 11, color: "#999" }}>Young Persons</Text>
        </div>

        {/* Badge: coloured dot + status text */}
        <Badge
          color={STATUS_COLOUR[home.status]}
          text={home.status.charAt(0).toUpperCase() + home.status.slice(1)}
        />

        {/* Link wraps Button — Next.js Link handles the navigation,
            antd Button handles the visual. They compose perfectly. */}
        <Link href={`/homes/${home.id}`}>
          <Button type="link">View →</Button>
        </Link>
      </div>
    </div>
  );
}
