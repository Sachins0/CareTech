"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Alert, Input, Modal, Typography } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { GET_HOME, GET_HOMES, SIGN_OFF_INCIDENT } from "@/gql_queries/homes";
import { useSignOffStore } from "@/store/use-signoff-store";

const { Text } = Typography;

export function SignOffPinModal({ careHomeId }: { careHomeId: string }) {
  const { pendingIncident, closeSignOff } = useSignOffStore();
  const [pinCode, setPinCode] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const [signOffIncident, { loading, error, reset }] = useMutation(SIGN_OFF_INCIDENT, {
    refetchQueries: [
      { query: GET_HOME, variables: { id: careHomeId } },
      { query: GET_HOMES },
    ],
  });

  const handleClose = () => {
    setPinCode("");
    setLocalError(null);
    reset();
    closeSignOff();
  };

  const handleConfirm = async () => {
    if (!pendingIncident) return;
    if (pinCode.trim().length < 4) {
      setLocalError("Please enter your 4-digit staff PIN");
      return;
    }
    setLocalError(null);

    try {
      await signOffIncident({
        variables: {
          incidentId: pendingIncident.id,
          pinCode: pinCode.trim(),
        },
      });
      handleClose();
    } catch (err) {
      console.error("Failed to sign off incident:", err);
    }
  };

  return (
    <Modal
      title="Manager Sign-Off Verification"
      open={Boolean(pendingIncident)}
      onCancel={handleClose}
      onOk={handleConfirm}
      okText="Verify PIN & Sign Off"
      confirmLoading={loading}
      destroyOnHidden
    >
      <div style={{ marginTop: 12 }}>
        <Text>
          Signing off: <strong>{pendingIncident?.title}</strong>
        </Text>
        <div style={{ marginTop: 16 }}>
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Enter your 4-digit PIN (Sarah: 1234)"
            maxLength={6}
            value={pinCode}
            onChange={(e) => {
              setPinCode(e.target.value);
              if (localError) setLocalError(null);
              if (error) reset();
            }}
            onPressEnter={handleConfirm}
          />
        </div>
        {(localError || error) && (
          <Alert
            type="error"
            title={localError ?? error?.message}
            style={{ marginTop: 12 }}
          />
        )}
      </div>
    </Modal>
  );
}
