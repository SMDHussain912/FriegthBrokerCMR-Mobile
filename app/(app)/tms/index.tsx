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
import { Link } from "expo-router";
import { tmsApi, type ExceptionRow } from "@/components/api";
import { StatusBadge, styles } from "@/components/ui";

export default function TmsScreen() {
  const [exceptions, setExceptions] = useState<ExceptionRow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    totalLoads: number;
    revenue: number;
    margin: number;
    marginPct: number;
  } | null>(null);

  const loadExceptions = useCallback(async () => {
    try {
      const result = await tmsApi.listExceptions(null, query ? { q: query } : undefined);
      setExceptions(result?.exceptions ?? []);
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Could not load exceptions.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [query]);

  const loadDashboard = useCallback(async () => {
    try {
      const result = await tmsApi.dashboard(null);
      setSummary(result?.summary ?? null);
    } catch {
      // Dashboard is a secondary read; swallow failures so the queue still renders.
    }
  }, []);

  useEffect(() => {
    loadExceptions();
    loadDashboard();
  }, [loadExceptions, loadDashboard]);

  const handleRefresh = () => {
    setRefreshing(true);
    Promise.all([loadExceptions(), loadDashboard()]).finally(() => setRefreshing(false));
  };

  return (
    <View style={styles.screen}>
      <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
        <View style={styles.row}>
          <Text style={styles.title}>Operations</Text>
        </View>
        {summary ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Today</Text>
            <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Total loads</Text>
                <Text style={{ color: "#e6edf8", fontSize: 20, fontWeight: "700" }}>
                  {summary.totalLoads}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Revenue</Text>
                <Text style={{ color: "#e6edf8", fontSize: 20, fontWeight: "700" }}>
                  ${summary.revenue.toLocaleString()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Margin</Text>
                <Text style={{ color: "#e6edf8", fontSize: 20, fontWeight: "700" }}>
                  ${summary.margin.toLocaleString()} ({summary.marginPct.toFixed(1)}%)
                </Text>
              </View>
            </View>
          </View>
        ) : null}
      </View>

      {error ? (
        <View style={[styles.errorBox, { marginHorizontal: 20, marginTop: 12 }]}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={{ paddingHorizontal: 20 }}>
        <View style={styles.row}>
          <Text style={styles.label}>Needs attention</Text>
          <Pressable onPress={() => {}} style={{ paddingVertical: 6 }}>
            <Text style={{ color: "#3b82f6", fontSize: 12, fontWeight: "600" }}>View all</Text>
          </Pressable>
        </View>
        <TextInput
          style={[styles.input, { marginTop: 8, marginBottom: 12 }]}
          value={query}
          onChangeText={setQuery}
          placeholder="Filter exceptions…"
          placeholderTextColor="#5b6b87"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <FlatList
          data={exceptions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 0, paddingBottom: 48 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3b82f6" />
          }
          ListEmptyComponent={
            <View style={styles.card}>
              <Text style={styles.value}>No loads need attention right now.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <View>
                  <Text style={{ color: "#e6edf8", fontSize: 15, fontWeight: "600" }}>
                    {item.loadNumber}
                  </Text>
                  <Text style={[styles.muted, { marginTop: 4 }]}>{item.summary}</Text>
                </View>
                <View>
                  <StatusBadge status={item.severity} />
                  <Text style={[styles.muted, { marginTop: 4 }]}>{item.kind.replace("_", " ")}</Text>
                </View>
              </View>
            </View>
          )}
        />
      </View>

      {loading && !error ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color="#3b82f6" size="large" />
        </View>
      ) : null}
    </View>
  );
}
