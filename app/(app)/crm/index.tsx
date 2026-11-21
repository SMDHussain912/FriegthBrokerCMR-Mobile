import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { crmApi, type Customer, type Lead } from "@/components/api";
import { StatusBadge, styles } from "@/components/ui";

const CRM_TABS = [
  { key: "customers" as const, label: "Customers" },
  { key: "leads" as const, label: "Leads" },
] as const;

type CrmTabKey = (typeof CRM_TABS)[number]["key"];

export default function CrmScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customerQuery, setCustomerQuery] = useState("");
  const [leadQuery, setLeadQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<CrmTabKey>("customers");

  const loadCustomers = useCallback(async () => {
    try {
      const result = await crmApi.listCustomers(null, customerQuery ? { q: customerQuery } : undefined);
      setCustomers(result?.customers ?? []);
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Could not load customers.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customerQuery]);

  const loadLeads = useCallback(async () => {
    try {
      const result = await crmApi.listLeads(null, leadQuery ? { q: leadQuery } : undefined);
      setLeads(result?.leads ?? []);
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Could not load leads.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [leadQuery]);

  useEffect(() => {
    loadCustomers();
    loadLeads();
  }, [loadCustomers, loadLeads]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadCustomers().finally(() => loadLeads().finally(() => setRefreshing(false)));
  };

  return (
    <View style={styles.screen}>
      <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
        <View style={styles.row}>
          <Text style={styles.title}>CRM</Text>
        </View>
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
        {CRM_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              paddingVertical: 10,
              alignItems: "center",
              backgroundColor: activeTab === tab.key ? "#1c2a4a" : "transparent",
              borderRightWidth: tab.key === "leads" ? 1 : 0,
              borderRightColor: styles.card.borderColor,
            }}
          >
            <Text
              style={{
                color: activeTab === tab.key ? "#3b82f6" : "#7d90af",
                fontSize: 12,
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
      </View>

      {error ? (
        <View style={[styles.errorBox, { marginHorizontal: 20, marginTop: 12 }]}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={{ paddingHorizontal: 20 }}>
        {activeTab === "customers" ? (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Customers</Text>
              <Pressable onPress={() => {}} style={{ paddingVertical: 6 }}>
                <Text style={{ color: "#3b82f6", fontSize: 12, fontWeight: "600" }}>Create</Text>
              </Pressable>
            </View>
            <TextInput
              style={[styles.input, { marginTop: 8, marginBottom: 12 }]}
              value={customerQuery}
              onChangeText={setCustomerQuery}
              placeholder="Search customers…"
              placeholderTextColor="#5b6b87"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <FlatList
              data={customers}
              keyExtractor={(item) => item._id}
              contentContainerStyle={{ padding: 0, paddingBottom: 48 }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3b82f6" />
              }
              ListEmptyComponent={
                <View style={styles.card}>
                  <Text style={styles.value}>No customers found.</Text>
                </View>
              }
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <Text style={{ color: "#e6edf8", fontSize: 15, fontWeight: "600" }}>
                    {item.name}
                  </Text>
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                    <StatusBadge status={String(item.status || undefined)} />
                    <StatusBadge status={String(item.type || undefined)} />
                  </View>
                  {item.email ? (
                    <Text style={[styles.muted, { marginTop: 4 }]}>{item.email}</Text>
                  ) : null}
                </View>
              )}
            />
          </>
        ) : (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Leads</Text>
              <Pressable onPress={() => {}} style={{ paddingVertical: 6 }}>
                <Text style={{ color: "#3b82f6", fontSize: 12, fontWeight: "600" }}>Create</Text>
              </Pressable>
            </View>
            <TextInput
              style={[styles.input, { marginTop: 8, marginBottom: 12 }]}
              value={leadQuery}
              onChangeText={setLeadQuery}
              placeholder="Search leads…"
              placeholderTextColor="#5b6b87"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <FlatList
              data={leads}
              keyExtractor={(item) => item._id}
              contentContainerStyle={{ padding: 0, paddingBottom: 48 }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3b82f6" />
              }
              ListEmptyComponent={
                <View style={styles.card}>
                  <Text style={styles.value}>No leads found.</Text>
                </View>
              }
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <Text style={{ color: "#e6edf8", fontSize: 15, fontWeight: "600" }}>
                    { "Untitled lead" }
                  </Text>
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                    <StatusBadge status={item.stage} />
                    <StatusBadge status={item.status} />
                  </View>
                  {item.value != null ? (
                    <Text style={[styles.muted, { marginTop: 4 }]}>
                      Value: ${Number(item.value).toLocaleString()}
                    </Text>
                  ) : null}
                </View>
              )}
            />
          </>
        )}
      </View>

      {loading && !error ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color="#3b82f6" size="large" />
        </View>
      ) : null}
    </View>
  );
}
