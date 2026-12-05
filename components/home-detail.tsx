"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useQuery } from "@apollo/client/react";
import { Alert, Badge, Button, Spin, Table, Tag, Typography } from "antd";
import { AddIncidentModal } from "@/components/add-incident-modal";
import { SignOffPinModal } from "@/components/signoff-pin-modal";
import { GET_HOME } from "@/gql_queries/homes";
import { useSignOffStore } from "@/store/use-signoff-store";

const { Title, Text } = Typography;

interface YoungPerson {
  id: string;
  name: string;
  roomNumber: string;
}

interface Incident {
  id: string;
  title: string;
  description: string;
  severity: "low" | "medium" | "high";
  status: string;
  youngPerson: {
    id: string;
    name: string;
  };
}

interface CareHomeDetail {
  id: string;
  name: string;
  location: string;
  status: "active" | "review" | "inspection";
  youngPersonsCount: number;
  manager: string;
  phone: string;
  youngPersons: YoungPerson[];
  incidents: Incident[];
}

export function HomeDetail({ id }: { id: string }) {
  const { data: session } = useSession();
  const openSignOff = useSignOffStore((state) => state.openSignOff);
  const canSignOff = session?.user?.editPrivileges.includes("signoff") ?? false;

  const {data, loading, error} = useQuery<{ home: CareHomeDetail | null }>(GET_HOME, { variables: { id } })
  const home = data ?. home;

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 32, maxWidth: 800, margin: "0 auto" }}>
        <Alert type="error" title={error.message} />
      </div>
    );
  }

  if (!home) {
    return (
      <div style={{ padding: 32, maxWidth: 800, margin: "0 auto" }}>
        <Link href="/" style={{ color: "#1677ff", fontSize: 14 }}>
          ← Back to Dashboard
        </Link>
        <Title level={3} style={{ marginTop: 16 }}>
          Home not found
        </Title>
      </div>
    );
  }

  // Columns definition for Ant Design's <Table>
  const columns = [
    { title: "Name", dataIndex: "name", key: "name" },
    { title: "Room", dataIndex: "roomNumber", key: "roomNumber" },
  ];

  const SEVERITY_COLOUR: Record<Incident["severity"], string> = {
    low: "blue",
    medium: "orange",
    high: "red",
  };

  const incidentColumns = [
    { title: "Title", dataIndex: "title", key: "title" },
    {
      title: "Young Person",
      key: "youngPerson",
      render: (_: unknown, record: Incident) => record.youngPerson.name,
    },
    {
      title: "Severity",
      dataIndex: "severity",
      key: "severity",
      render: (severity: Incident["severity"]) => (
        <Tag color={SEVERITY_COLOUR[severity] ?? "default"}>
          {severity.toUpperCase()}
        </Tag>
      ),
    },
    { title: "Status", dataIndex: "status", key: "status" },
    {
      title: "Action",
      key: "action",
      render: (_: unknown, record: Incident) => {
        if (record.status === "signed_off") {
          return <Tag color="green">Signed Off</Tag>;
        }
        if (!canSignOff) {
          return <Text type="secondary">Awaiting Manager</Text>;
        }
        return (
          <Button
            size="small"
            type="primary"
            onClick={() => openSignOff(record.id, record.title)}
          >
            Sign Off
          </Button>
        );
      },
    },
  ];

  return (
    <div style={{ padding: 32, maxWidth: 800, margin: "0 auto" }}>
      <Link href="/" style={{ color: "#1677ff", fontSize: 14 }}>
        ← Back to Dashboard
      </Link>

      <div
        style={{
          marginTop: 24,
          marginBottom: 32,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <Title level={2} style={{ margin: 0 }}>
            {home.name}
          </Title>
          <Text type="secondary">{home.location}</Text>
        </div>
        <AddIncidentModal careHomeId={home.id} youngPersons={home.youngPersons} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
        <InfoCard label="Manager" value={home.manager} />
        <InfoCard label="Phone" value={home.phone} />
        <InfoCard label="Young Persons" value={String(home.youngPersonsCount)} />
        <div
          style={{
            background: "#fff",
            borderRadius: 8,
            padding: "16px 20px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ fontSize: 12, color: "#999", marginBottom: 4 }}>Status</div>
          <Badge
            color={home.status === "active" ? "green" : home.status === "review" ? "orange" : "red"}
            text={home.status.charAt(0).toUpperCase() + home.status.slice(1)}
          />
        </div>
      </div>

      <Title level={4}>Residents (Young Persons)</Title>
      <Table
        dataSource={home.youngPersons}
        columns={columns}
        rowKey="id"
        pagination={false}
        style={{ marginBottom: 32 }}
      />

      <Title level={4}>Incidents</Title>
      <Table
        dataSource={home.incidents}
        columns={incidentColumns}
        rowKey="id"
        pagination={false}
        locale={{ emptyText: "No incidents logged for this home yet" }}
      />

      <SignOffPinModal careHomeId={home.id} />
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 8,
        padding: "16px 20px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
      }}
    >
      <div style={{ fontSize: 12, color: "#999", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 600 }}>{value}</div>
    </div>
  );
}
