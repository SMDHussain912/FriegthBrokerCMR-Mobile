import { useCallback, useEffect, useState } from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "@/components/AuthContext";
import {
  computeMargin,
  formatMoney,
  sortStops,
  tenderStatusLabel,
  marginTone,
} from "@/lib/crmTmsLogic";
import { tmsApi, type Financials, type LoadStatus, type Stop, type Tender, type LoadEvent } from "@/components/api";
import { DataPoint, StatusBadge, styles } from "@/components/ui";

const STOP_TRANSITIONS = {
  pending: ["arrived", "skipped"],
  arrived: ["departed", "skipped"],
  departed: ["completed"],
  completed: [],
  skipped: [],
};

const TMS_TABS = [
  { key: "stops" as const, label: "Stops" },
  { key: "tenders" as const, label: "Tenders" },
  { key: "activity" as const, label: "Activity" },
  { key: "financials" as const, label: "Financials" },
] as const;

type TmsTabKey = (typeof TMS_TABS)[number]["key"];

export default function TmsLoadScreen() {
  const { loadId } = useLocalSearchParams() as { loadId: string };
  const id = (loadId as unknown as string) || "";
  const { token } = useAuth();

  const [load, setLoad] = useState<{ id: string; loadNumber: string; status: string } | null>(null);
  const [financials, setFinancials] = useState<Financials | null>(null);
  const [stops, setStops] = useState<Stop[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [events, setEvents] = useState<LoadEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTenderRate, setNewTenderRate] = useState("");
  const [creatingTender, setCreatingTender] = useState(false);
  const [activeTab, setActiveTab] = useState<TmsTabKey>("stops");
  const [financeForm, setFinanceForm] = useState({
    customerRate: "",
    carrierCost: "",
    accessorials: "",
    notes: "",
  });
  const [savingFinancials, setSavingFinancials] = useState(false);

  const loadData = useCallback(async () => {
    if (!id || !token) return;
    setLoading(true);
    setError(null);
    try {
      await Promise.all([
        tmsApi.getFinancials(id, token).then((r) => {
          setLoad(r?.load ?? null);
          setFinancials(r?.financials ?? null);
        }),
        tmsApi.listStops(id, token).then((r) => setStops(sortStops(r?.stops ?? []))),
        tmsApi.listTenders(id, token).then((r) => setTenders(r?.tenders ?? [])),
        tmsApi.listEvents(id, token).then((r) => setEvents(r?.events ?? [])),
      ]);
    } catch (err: any) {
      setError(err?.message || "Could not load this load's operations.");
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleTenderCreate() {
    if (!id || !token || creatingTender) return;
    const rate = Number(newTenderRate);
    if (!Number.isFinite(rate) || rate <= 0) {
      setError("Enter a valid rate offered.");
      return;
    }
    setCreatingTender(true);
    setError(null);
    try {
      setError("Please select a carrier first (carrier picker not yet implemented).");
    } catch (err: any) {
      setError(err?.message || "Failed to create tender.");
    } finally {
      setCreatingTender(false);
    }
  }

  async function handleStopStatus(stop: Stop, nextStatus: string) {
    if (!id || !token) return;
    try {
      await tmsApi.setStopStatus(stop._id, { status: nextStatus as any }, token);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to update stop status.");
    }
  }

  async function handleTenderStatusUpdate(tenderId: string, status: string) {
    if (!token) return;
    try {
      await tmsApi.updateTenderStatus(tenderId, { status: status as any }, token);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to update tender status.");
    }
  }

  async function handleSaveFinancials() {
    if (!id || !token || savingFinancials) return;
    setSavingFinancials(true);
    setError(null);
    try {
      const payload = {
        customerRate: financeForm.customerRate ? Number(financeForm.customerRate) : undefined,
        carrierCost: financeForm.carrierCost ? Number(financeForm.carrierCost) : undefined,
        accessorials: financeForm.accessorials ? Number(financeForm.accessorials) : undefined,
        notes: financeForm.notes || undefined,
      };
      await tmsApi.updateFinancials(id, payload, token);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to save financials.");
    } finally {
      setSavingFinancials(false);
    }
  }

  async function handleLoadStatusUpdate(status: LoadStatus) {
    if (!id || !token) return;
    try {
      await tmsApi.updateLoadStatus(id, { status }, token);
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to update load status.");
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
        </View>
      </View>
    );
  }

  const previewMargin = computeMargin(
    financeForm.customerRate || financials?.customerRate || 0,
    financeForm.carrierCost || financials?.carrierCost || 0,
    financeForm.accessorials || financials?.accessorials || 0
  );
  const marginToneResult = marginTone(previewMargin.margin);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
        {/* Header */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.title}>Load {load.loadNumber}</Text>
            <StatusBadge status={load.status} />
          </View>
          <Text style={styles.subtitle}>{load.origin?.city} → {load.destination?.city}</Text>
        </View>

        {/* Tab Bar */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: styles.card.backgroundColor,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: styles.card.borderColor,
            marginTop: 12,
            overflow: "hidden",
          }}
        >
          {TMS_TABS.map((tab, index) => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={{
                flex: 1,
                paddingVertical: 10,
                alignItems: "center",
                backgroundColor: activeTab === tab.key ? "#1c2a4a" : "transparent",
                borderRightWidth: index === TMS_TABS.length - 1 ? 0 : 1,
                borderRightColor: styles.card.borderColor,
              }}
            >
              <Text
                style={{
                  color: activeTab === tab.key ? "#3b82f6" : "#7d90af",
                  fontSize: 11,
                  fontWeight: "600",
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* STOPS TAB */}
        {activeTab === "stops" && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.sectionTitle}>Stops</Text>
            </View>
            <FlatList
              data={stops}
              keyExtractor={(item) => item._id}
              contentContainerStyle={{ paddingBottom: 8 }}
              ListEmptyComponent={<Text style={[styles.muted, { padding: 16 }}]>No stops defined.</Text>}
              renderItem={({ item }) => {
                const transitions = STOP_TRANSITIONS[item.status as keyof typeof STOP_TRANSITIONS] || [];
                return (
                  <View style={styles.card} key={item._id}>
                    <View style={styles.row}>
                      <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "600" }}>
                        Stop {item.sequence} — {item.type}
                      </Text>
                      <StatusBadge status={item.status as string} />
                    </View>
                    {item.name ? (
                      <Text style={[styles.muted, { marginTop: 4 }]}>{item.name}</Text>
                    ) : null}
                    {item.address && (
                      <Text style={[styles.muted, { marginTop: 2, fontSize: 12 }]}>
                        {item.address.street}, {item.address.city}, {item.address.state}
                      </Text>
                    )}
                    {item.appointmentWindow && (
                      <Text style={[styles.muted, { marginTop: 2, fontSize: 12 }]}>
                        Appt: {new Date(item.appointmentWindow.start).toLocaleString()} - {new Date(item.appointmentWindow.end).toLocaleString()}
                      </Text>
                    )}
                    <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                      {transitions.map((next) => (
                        <Pressable
                          key={next}
                          onPress={() => handleStopStatus(item, next)}
                          style={{
                            borderWidth: 1,
                            borderColor: "#25334f",
                            borderRadius: 6,
                            paddingVertical: 6,
                            paddingHorizontal: 10,
                          }}
                        >
                          <Text style={{ color: "#3b82f6", fontSize: 11, fontWeight: "600" }}>
                            {next}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                );
              }}
            />
          </View>
        )}

        {/* TENDERS TAB */}
        {activeTab === "tenders" && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.sectionTitle}>Tenders</Text>
            </View>
            {tenders.length === 0 ? (
              <Text style={[styles.muted, { marginTop: 8 }]}>No tenders yet.</Text>
            ) : (
              <FlatList
                data={tenders}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ paddingBottom: 8 }}
                renderItem={({ item }) => {
                  const tenderTransitions = {
                    tendered: ["accepted", "rejected", "cancelled"],
                    accepted: ["cancelled"],
                    rejected: [],
                    cancelled: [],
                    expired: [],
                  };
                  const nextStatuses = tenderTransitions[item.status as keyof typeof tenderTransitions] || [];
                  return (
                    <View style={styles.card} key={item._id}>
                      <View style={styles.row}>
                        <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "600" }}>
                          {item.carrierName ?? item.carrier}
                        </Text>
                        <StatusBadge status={item.status} />
                      </View>
                      {item.rateOffered != null ? (
                        <Text style={[styles.muted, { marginTop: 4 }]}>
                          {formatMoney(item.rateOffered, item.currency || "USD")} · {tenderStatusLabel(item.status)}
                        </Text>
                      ) : null}
                      {item.notes && (
                        <Text style={[styles.muted, { marginTop: 4, fontSize: 12 }]}>{item.notes}</Text>
                      )}
                      {nextStatuses.length > 0 && (
                        <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                          {nextStatuses.map((next) => (
                            <Pressable
                              key={next}
                              onPress={() => handleTenderStatusUpdate(item._id, next)}
                              style={{
                                borderWidth: 1,
                                borderColor: "#25334f",
                                borderRadius: 6,
                                paddingVertical: 6,
                                paddingHorizontal: 10,
                              }}
                            >
                              <Text style={{ color: "#3b82f6", fontSize: 11, fontWeight: "600" }}>
                                {next}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                }}
              />
            )}
            <View style={{ marginTop: 10 }}>
              <Text style={styles.sectionTitle}>Create Tender</Text>
              <TextInput
                style={[styles.input, { width: 140 }]}
                value={newTenderRate}
                onChangeText={setNewTenderRate}
                placeholder="Rate offered"
                placeholderTextColor="#5b6b87"
                keyboardType="numeric"
              />
              <Pressable
                style={[styles.secondaryButton, { marginTop: 8 }]}
                onPress={handleTenderCreate}
                disabled={creatingTender}
              >
                <Text style={styles.secondaryButtonText}>
                  {creatingTender ? "Creating…" : "Create tender"}
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* ACTIVITY TAB */}
        {activeTab === "activity" && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.sectionTitle}>Activity History</Text>
            </View>
            {events.length === 0 ? (
              <Text style={[styles.muted, { marginTop: 8, padding: 16 }}>No activity recorded.</Text>
            ) : (
              <FlatList
                data={events}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ paddingBottom: 8 }}
                renderItem={({ item }) => (
                  <View style={styles.card} key={item._id}>
                    <View style={styles.row}>
                      <Text style={{ color: "#e6edf8", fontSize: 13, fontWeight: "600" }}>
                        {item.type?.replace(/_/g, " ")}
                      </Text>
                      <StatusBadge status={item.status} />
                    </View>
                    <Text style={{ color: "#e6edf8", fontSize: 14, marginTop: 4 }}>{item.summary}</Text>
                    {item.details && (
                      <Text style={[styles.muted, { marginTop: 2, fontSize: 12 }]}>{JSON.stringify(item.details)}</Text>
                    )}
                    <Text style={[styles.muted, { marginTop: 2, fontSize: 11 }}>
                      {new Date(item.occurredAt).toLocaleString()} • {item.actor || "System"}
                    </Text>
                  </View>
                )}
              />
            )}
          </View>
        )}

        {/* FINANCIALS TAB */}
        {activeTab === "financials" && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.sectionTitle}>Financials</Text>
            </View>

            {/* Current Financials */}
            {financials && (
              <View style={{ marginBottom: 16, padding: 12, backgroundColor: "#0a1220", borderRadius: 8, borderWidth: 1, borderColor: "#25334f" }}>
                <View style={styles.row}>
                  <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "600" }}>Current</Text>
                  {financials.margin != null && (
                    <StatusBadge status={marginTone(financials.margin).tone === "success" ? "PASS" : marginTone(financials.margin).tone === "danger" ? "FAIL" : "NEEDS_REVIEW"} />
                  )}
                </View>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 8 }}>
                  <DataPoint label="Customer Rate" value={formatMoney(financials.customerRate, financials.currency)} mono />
                  <DataPoint label="Carrier Cost" value={formatMoney(financials.carrierCost, financials.currency)} mono />
                  <DataPoint label="Accessorials" value={formatMoney(financials.accessorials, financials.currency)} mono />
                  <DataPoint label="Margin" value={formatMoney(financials.margin, financials.currency)} mono />
                  <DataPoint label="Margin %" value={`${financials.marginPct?.toFixed(2) ?? 0}%`} mono />
                </View>
              </View>
            )}

            {/* Financials Form */}
            <form onSubmit={(e) => { e.preventDefault(); handleSaveFinancials(); }}>
              <Text style={styles.sectionTitle}>Update Financials</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
                <TextInput
                  style={[styles.input, { flex: 1, minWidth: 140 }]}
                  value={financeForm.customerRate}
                  onChangeText={(v) => setFinanceForm({ ...financeForm, customerRate: v })}
                  placeholder="Customer rate"
                  placeholderTextColor="#5b6b87"
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, { flex: 1, minWidth: 140 }]}
                  value={financeForm.carrierCost}
                  onChangeText={(v) => setFinanceForm({ ...financeForm, carrierCost: v })}
                  placeholder="Carrier cost"
                  placeholderTextColor="#5b6b87"
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, { flex: 1, minWidth: 140 }]}
                  value={financeForm.accessorials}
                  onChangeText={(v) => setFinanceForm({ ...financeForm, accessorials: v })}
                  placeholder="Accessorials"
                  placeholderTextColor="#5b6b87"
                  keyboardType="numeric"
                />
              </View>

              {/* Margin Preview */}
              <View style={{ padding: 12, backgroundColor: "#0a1220", borderRadius: 8, borderWidth: 1, borderColor: "#25334f", marginBottom: 12 }}>
                <Text style={{ color: "#e6edf8", fontSize: 13, fontWeight: "600", marginBottom: 4 }}>Preview</Text>
                <Text style={{ color: "#e6edf8", fontSize: 14 }}>
                  Revenue {formatMoney(previewMargin.revenue)} · Margin {formatMoney(previewMargin.margin)} ({previewMargin.marginPct.toFixed(2)}%)
                </Text>
                <StatusBadge status={marginToneResult.tone === "success" ? "PASS" : marginToneResult.tone === "danger" ? "FAIL" : "NEEDS_REVIEW"} style={{ marginTop: 8 }} />
              </View>

              <TextInput
                style={[styles.input, { marginBottom: 12 }]}
                value={financeForm.notes}
                onChangeText={(v) => setFinanceForm({ ...financeForm, notes: v })}
                placeholder="Notes"
                placeholderTextColor="#5b6b87"
              />

              <Pressable
                style={[styles.primaryButton, { marginTop: 8 }]}
                onPress={handleSaveFinancials}
                disabled={savingFinancials}
              >
                <Text style={styles.primaryButtonText}>
                  {savingFinancials ? "Saving…" : "Save financials"}
                </Text>
              </Pressable>
            </form>

            {/* Load Status */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Load Status</Text>
              {["POSTED", "ASSIGNED", "IN_TRANSIT", "DELIVERED", "CANCELLED"].map((status) => (
                <Pressable
                  key={status}
                  onPress={() => handleLoadStatusUpdate(status as LoadStatus)}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    marginBottom: 6,
                    borderWidth: 1,
                    borderColor: load.status === status ? "#3b82f6" : "#25334f",
                    backgroundColor: load.status === status ? "#132444" : "#0e1628",
                    borderRadius: 8,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ color: load.status === status ? "#3b82f6" : "#e6edf8", fontWeight: "600" }}>
                    {status.replace(/_/g, " ")}
                  </Text>
                  {load.status === status && <StatusBadge status="PASS" />}
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
