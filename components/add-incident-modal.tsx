"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Alert, Button, Form, Input, Modal, Select } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { CREATE_INCIDENT, GET_HOME, GET_HOMES } from "@/gql_queries/homes";

// 1. ZOD VALIDATION SCHEMA
// Defines BOTH runtime validation rules AND the TypeScript type (below)!
// TODO (Task 1): Tighten these rules:
// - title: min 3 characters with a helpful error message
// - description: min 10 characters with a helpful error message
// - severity: z.enum(["low", "medium", "high"])
// - youngPersonId: z.string().min(1, "Please select a young person")
const incidentSchema = z.object({
  title: z.string().min(3, "Title must be atleast 3 chars"),
  description: z.string().min(10, "Please provide at least 10 characters of detail"),
  severity: z.enum(["low", "medium", "high"]),
  youngPersonId: z.string().min(1, "Please select a young person"),
});

// z.infer extracts the TypeScript type directly from the Zod schema — no duplication!
type IncidentFormValues = z.infer<typeof incidentSchema>;

interface YoungPersonOption {
  id: string;
  name: string;
  roomNumber: string;
}

interface AddIncidentModalProps {
  careHomeId: string;
  youngPersons: YoungPersonOption[];
}

export function AddIncidentModal({ careHomeId, youngPersons }: AddIncidentModalProps) {
  const [open, setOpen] = useState(false);

  // 2. REACT HOOK FORM SETUP
  // zodResolver connects our Zod schema to RHF so validation runs automatically on submit
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      title: "",
      description: "",
      severity: "low",
      youngPersonId: "",
    },
  });

  // TODO (Step 4 — Task 1): Wire up Apollo's `useMutation` hook here!
  // Call `useMutation(CREATE_INCIDENT, { refetchQueries: [...] })`
  // Refetch both GET_HOME (with variables: { id: careHomeId }) AND GET_HOMES.
  // Destructure: [createIncident, { loading: mutating, error: mutationError }]
  const [createIncident, {loading: mutating, error: mutationError}] = useMutation(CREATE_INCIDENT, {
    refetchQueries : [
      {query: GET_HOME, variables: {id: careHomeId}},
      {query: GET_HOMES}
    ]
  }
  )

  // Runs ONLY after Zod confirms every field is valid!
  const onSubmit = async (values: IncidentFormValues) => {
    // TODO (Step 4 — Task 2):
    // 1. Wrap in try / catch (never swallow errors silently!)
    // 2. Call `await createIncident({ variables: { input: { ...values, careHomeId } } })`
    // 3. Only call `reset()` and `setOpen(false)` if the mutation succeeded!
    // 4. In `catch (err)`, log with `console.error(...)` so the modal stays open to show `mutationError`.
    try {
      await createIncident({variables: {input: {...values, careHomeId}}})
      reset();
      setOpen(false);
    } catch (err) {
      console.error("Failed to create incident:", err)
    }
    
  };

  return (
    <>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>
        Log Incident
      </Button>

      <Modal
        title="Log New Incident"
        open={open}
        onCancel={() => {
          reset();
          setOpen(false);
        }}
        footer={null}
        destroyOnHidden
      >
        {/* layout="vertical" puts labels neatly above each Ant Design input */}
        <Form layout="vertical" onFinish={handleSubmit(onSubmit)} style={{ marginTop: 16 }}>
          {mutationError && (
            <Alert
              type="error"
              title={mutationError.message}
              style={{ marginBottom: 16 }}
            />
          )}
          {/* Field 1: Young Person Select */}
          <Form.Item
            label="Young Person"
            validateStatus={errors.youngPersonId ? "error" : ""}
            help={errors.youngPersonId?.message}
          >
            <Controller
              name="youngPersonId"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  placeholder="Select a young person"
                  value={field.value || undefined}
                  options={youngPersons.map((yp) => ({
                    value: yp.id,
                    label: `${yp.name} (Room ${yp.roomNumber})`,
                  }))}
                />
              )}
            />
          </Form.Item>

          {/* Field 2: Title Input */}
          <Form.Item
            label="Incident Title"
            validateStatus={errors.title ? "error" : ""}
            help={errors.title?.message}
          >
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="e.g. Missed curfew, Medication refusal" />
              )}
            />
          </Form.Item>

          {/* Field 3: Severity Select */}
          {/* TODO (Task 2): Wrap an Ant Design <Select> inside <Controller> for `severity`!
              Options should be:
                { value: "low", label: "Low" }
                { value: "medium", label: "Medium" }
                { value: "high", label: "High" }
          */}
          <Form.Item
            label="Severity"
            validateStatus={errors.severity ? "error" : ""}
            help={errors.severity?.message}
          >
            <Controller
              name="severity"
              control={control}
              render={({ field }) => (
                <Select 
                  {...field} 
                  placeholder="Choose severity type" 
                  value={field.value || undefined}
                  options={[ { value: "low", label: "Low" },
                            { value: "medium", label: "Medium" },
                            { value: "high", label: "High" }]}
                  />
              )}
            />
          </Form.Item>

          {/* Field 4: Description TextArea */}
          <Form.Item
            label="Description"
            validateStatus={errors.description ? "error" : ""}
            help={errors.description?.message}
          >
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  rows={4}
                  placeholder="Describe what happened objectively (facts, times, actions taken)..."
                />
              )}
            />
          </Form.Item>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
            <Button
              onClick={() => {
                reset();
                setOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting || mutating}>
              Submit Incident
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
}
