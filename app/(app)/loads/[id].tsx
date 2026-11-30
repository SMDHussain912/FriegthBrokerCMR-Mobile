import { useCallback, useEffect, useRef, useState } from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useAuth } from "@/components/AuthContext";
import { carriersApi, loadsApi, workflowApi, ApiError, type Carrier, type Load, type LoadStatus } from "@/components/api";
import { enqueueMutation } from "@/services/offlineSync";
import { DataPoint, StatusBadge, styles } from "@/components/ui";

/**
 * Load detail — shows the load dossier and lets a broker assign a carrier.
 * Assignment runs the backend vetting engine; a rejected carrier surfaces the
 * server's failure reason.
 */
export default function LoadDetailScreen() {
  // expo-router returns string | null for path params; the `/:id` route
  // guarantees a non-null value at runtime.
  const { id } = useLocalSearchParams() as { id: string };
  const idStr: string = id as unknown as string;
  const router = useRouter();
  const { token, user } = useAuth();

  const [load, setLoad] = useState<Load | null>(null);
  const [carriers, setCarriers] = useState<Carrier[]>([]);
  const [selectedCarrierId, setSelectedCarrierId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [updatingWorkflow, setUpdatingWorkflow] = useState(false);
  const [signedBy, setSignedBy] = useState("");
  const [podUri, setPodUri] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchLoad = useCallback(async () => {
    if (!idStr || !token) return;
    try {
      const result = await loadsApi.get(idStr, token);
      setLoad(result?.load ?? null);
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Could not load this load.");
    } finally {
      setLoading(false);
    }
  }, [idStr, token]);

  useEffect(() => {
    fetchLoad();
  }, [fetchLoad]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await carriersApi.list();
        if (!cancelled) setCarriers(result?.carriers ?? []);
      } catch {
        // The carrier picker is optional; the load view still works without it.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleAssign() {
    if (!load || !selectedCarrierId || !token || assigning) return;
    setAssigning(true);
    setError(null);
    setSuccess(null);
    try {
      // Backend /loads/:id/assign derives actor identity + role from the JWT
      // and expects { carrierId, overrideReason?, allowOverride? } only.
      const result = await loadsApi.assign(
        load._id,
        selectedCarrierId,
        token
      );
      const name = result?.assignment?.carrierName ?? "Carrier";
      setSuccess(`${name} assigned to ${load.loadNumber}.`);
      setSelectedCarrierId(null);
      await fetchLoad();
    } catch (err: any) {
      setError(err?.message || "Assignment failed.");
    } finally {
      setAssigning(false);
    }
  }

  async function handleAdvanceStatus(nextStatus: LoadStatus) {
    if (!load || !token || updatingWorkflow) return;
    setUpdatingWorkflow(true);
    setError(null);
    setSuccess(null);
    const idempKey = `mob-status-${load._id}-${nextStatus}`;
    try {
      const res = await workflowApi.updateStatus(load._id, { status: nextStatus }, token, idempKey);
      if (res?.load) setLoad(res.load);
      setSuccess(`Status updated to ${nextStatus.replace(/_/g, " ")}.`);
    } catch (err: any) {
      if (err instanceof ApiError && (err.status === 503 || err.status === 0)) {
        await enqueueMutation({
          method: "PATCH",
          path: `/api/workflow/loads/${encodeURIComponent(load._id)}/status`,
          body: { status: nextStatus },
          idempotencyKey: idempKey,
        });
        setSuccess(`Offline: queued status update (${nextStatus}) for sync.`);
      } else {
        setError(err?.message || "Status update failed.");
      }
    } finally {
      setUpdatingWorkflow(false);
    }
  }

  async function handleCapturePodPhoto() {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        setError("Camera permission is required to photograph POD documents.");
        return;
      }
    }
    setShowCamera(true);
  }

  async function handleSnapPicture() {
    try {
      const pic = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
      if (pic?.uri) {
        setPodUri(pic.uri);
        setShowCamera(false);
      }
    } catch {
      setError("Failed to capture POD image.");
    }
  }

  async function handleSubmitPod() {
    if (!load || !token || updatingWorkflow) return;
    if (!signedBy.trim()) {
      setError("Receiver signature name is required for POD.");
      return;
    }
    setUpdatingWorkflow(true);
    setError(null);
    setSuccess(null);
    const body = { signedBy: signedBy.trim(), documentUri: podUri.trim() || undefined, conditionAtDelivery: "GOOD" };
    const idempKey = `mob-pod-${load._id}`;
    try {
      const res = await workflowApi.recordPod(load._id, body, token, idempKey);
      if (res?.load) setLoad(res.load);
      setSuccess("Proof of delivery submitted.");
      setSignedBy("");
      setPodUri("");
    } catch (err: any) {
      if (err instanceof ApiError && (err.status === 503 || err.status === 0)) {
        await enqueueMutation({
          method: "POST",
          path: `/api/workflow/loads/${encodeURIComponent(load._id)}/pod`,
          body,
          idempotencyKey: idempKey,
        });
        setSuccess("Offline: POD queued with idempotency protection for automatic sync.");
      } else {
        setError(err?.message || "Failed to record POD.");
      }
    } finally {
      setUpdatingWorkflow(false);
    }
  }

  if (loading) {
    return (
      <View style={[styles.screen, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color="#3b82f6" />
      </View>
    );
  }

  if (!load) {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error ?? "Load not found."}</Text>
          </View>
          <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
            <Text style={styles.secondaryButtonText}>Go back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: load.loadNumber }} />

      <View style={styles.row}>
        <Text style={styles.title}>{load.loadNumber}</Text>
        <StatusBadge status={load.status} />
      </View>
      <Text style={[styles.subtitle, { marginBottom: 20 }]}>
        {load.origin?.city}, {load.origin?.state} → {load.destination?.city},{" "}
        {load.destination?.state}
      </Text>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {success ? (
        <View style={styles.successBox}>
          <Text style={styles.successText}>{success}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <DataPoint label="Shipper" value={load.shipperName} />
        <DataPoint label="Commodity" value={load.commodity} />
        <DataPoint label="Equipment" value={load.equipmentType?.replace(/_/g, " ")} mono />
        <DataPoint
          label="Declared value"
          value={
            load.declaredCargoValue != null
              ? `$${Number(load.declaredCargoValue).toLocaleString()}`
              : null
          }
          mono
        />
        <DataPoint label="Pickup" value={formatDate(load.origin?.pickupDate)} />
        <DataPoint label="Delivery" value={formatDate(load.destination?.deliveryDate)} />
        {load.assignedCarrier ? (
          <>
            <DataPoint label="Assigned carrier" value={load.assignedCarrier.legalName} />
            <DataPoint
              label="DOT / MC"
              value={`${load.assignedCarrier.dotNumber} / ${load.assignedCarrier.mcNumber}`}
              mono
            />
          </>
        ) : null}
      </View>

      {load.status === "POSTED" ? (
        <View style={styles.card}>
          <Text style={styles.title}>Accept load</Text>
          <Text style={[styles.subtitle, { marginTop: 4, marginBottom: 12 }]}>
            Assign a carrier. Vetting runs automatically before assignment.
          </Text>

          {carriers.length === 0 ? (
            <Text style={styles.value}>No carriers available.</Text>
          ) : (
            carriers.map((carrier) => {
              const selected = selectedCarrierId === carrier._id;
              return (
                <Pressable
                  key={carrier._id}
                  onPress={() => setSelectedCarrierId(carrier._id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={{
                    borderWidth: 1,
                    borderColor: selected ? "#3b82f6" : "#25334f",
                    backgroundColor: selected ? "#132444" : "#0e1628",
                    borderRadius: 8,
                    padding: 12,
                    marginBottom: 8,
                  }}
                >
                  <View style={styles.row}>
                    <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "600" }}>
                      {carrier.legalName}
                    </Text>
                    <StatusBadge status={carrier.overallStatus} />
                  </View>
                  <Text style={[styles.muted, { marginTop: 4 }]}>
                    USDOT {carrier.dotNumber} · MC {carrier.mcNumber} ·{" "}
                    {carrier.safetyRating?.replace(/_/g, " ")}
                  </Text>
                </Pressable>
              );
            })
          )}

          <Pressable
            style={[
              styles.primaryButton,
              !selectedCarrierId || assigning ? styles.primaryButtonDisabled : null,
            ]}
            onPress={handleAssign}
            disabled={!selectedCarrierId || assigning}
          >
            <Text style={styles.primaryButtonText}>
              {assigning ? "Assigning…" : "Accept & assign carrier"}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {["ASSIGNED", "DISPATCHED", "PICKED_UP", "IN_TRANSIT"].includes(load.status) ? (
        <View style={styles.card}>
          <Text style={styles.title}>Driver & Transit Updates</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {(
              ({
                ASSIGNED: ["DISPATCHED"],
                DISPATCHED: ["PICKED_UP", "IN_TRANSIT"],
                PICKED_UP: ["IN_TRANSIT", "DELIVERED"],
                IN_TRANSIT: ["DELIVERED"],
              } as Partial<Record<LoadStatus, LoadStatus[]>>)[load.status] || []
            ).map((next) => (
              <Pressable
                key={next}
                style={[styles.primaryButton, { marginTop: 0, paddingHorizontal: 14 }, updatingWorkflow ? styles.primaryButtonDisabled : null]}
                disabled={updatingWorkflow}
                onPress={() => handleAdvanceStatus(next as LoadStatus)}
              >
                <Text style={styles.primaryButtonText}>Mark {next.replace(/_/g, " ")}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {["DELIVERED", "IN_TRANSIT", "PICKED_UP"].includes(load.status) ? (
        <View style={styles.card}>
          <Text style={styles.title}>Proof of Delivery (POD)</Text>
          <Text style={[styles.subtitle, { marginTop: 4, marginBottom: 12 }]}>
            Capture delivery photo and receiver sign-off.
          </Text>

          {showCamera ? (
            <View style={{ height: 220, borderRadius: 10, overflow: "hidden", marginBottom: 12 }}>
              <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back" />
              <Pressable style={[styles.primaryButton, { marginTop: 8 }]} onPress={handleSnapPicture}>
                <Text style={styles.primaryButtonText}>Capture POD Photo</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable style={[styles.secondaryButton, { marginBottom: 12 }]} onPress={handleCapturePodPhoto}>
              <Text style={styles.secondaryButtonText}>
                {podUri ? `Photo attached (${podUri.slice(-18)})` : "Open Camera for POD"}
              </Text>
            </Pressable>
          )}

          <Text style={styles.label}>Signed by (receiver name)</Text>
          <TextInput
            style={styles.input}
            value={signedBy}
            onChangeText={setSignedBy}
            placeholder="Receiver full name"
            placeholderTextColor="#5b6b87"
          />

          <Pressable
            style={[styles.primaryButton, updatingWorkflow ? styles.primaryButtonDisabled : null]}
            disabled={updatingWorkflow}
            onPress={handleSubmitPod}
          >
            <Text style={styles.primaryButtonText}>
              {updatingWorkflow ? "Submitting…" : "Submit POD"}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}

function formatDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString();
}
