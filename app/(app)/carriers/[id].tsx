import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { carriersApi, type Carrier } from "@/components/api";
import { StatusBadge, DataPoint, styles } from "@/components/ui";
import { useAuth } from "@/components/AuthContext";

/**
 * Carrier detail screen with full dossier and vetting evaluation.
 * Mirrors the web carrier-detail-client component.
 */
export default function CarrierDetailScreen({ route: { params } }: { route: { params: { id: string } } }) {
  const { id } = params;
  const { token } = useAuth();
  const [carrier, setCarrier] = useState<Carrier | null>(null);
  const [vetting, setVetting] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [carrierResult, vettingResult] = await Promise.allSettled([
        carriersApi.get(id, token),
        carriersApi.vet(id, token),
      ]);

      if (carrierResult.status === "fulfilled" && carrierResult.value.success) {
        setCarrier(carrierResult.value.carrier);
      } else {
        setError(carrierResult.status === "rejected" ? carrierResult.reason?.message : "Failed to load carrier");
      }

      if (vettingResult.status === "fulfilled" && vettingResult.value.success) {
        setVetting(vettingResult.value.evaluation);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load carrier data");
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleMaps = (address: string) => {
    const url = Platform.OS === "ios" 
      ? `maps://?q=${encodeURIComponent(address)}`
      : `geo:0,0?q=${encodeURIComponent(address)}`;
    Linking.openURL(url);
  };

  if (loading) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator color="#3b82f6" size="large" style={{ marginTop: 100 }} />
      </View>
    );
  }

  if (error || !carrier) {
    return (
      <View style={styles.screen}>
        <View style={{ padding: 20, alignItems: "center" }}>
          <Text style={styles.errorText}>{error || "Carrier not found"}</Text>
        </View>
      </View>
    );
  }

  const fullAddress = `${carrier.contact?.address?.street}, ${carrier.contact?.address?.city}, ${carrier.contact?.address?.state} ${carrier.contact?.address?.zip}`.trim();

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
        {/* Header */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={{ color: "#e6edf8", fontSize: 20, fontWeight: "700" }}>
              {carrier.legalName}
            </Text>
            <StatusBadge status={carrier.overallStatus} />
          </View>
          {carrier.dbaName && (
            <Text style={[styles.muted, { marginTop: 4 }]}>DBA: {carrier.dbaName}</Text>
          )}
          <View style={{ flexDirection: "row", gap: 16, marginTop: 12 }}>
            <StatusBadge status={carrier.authorityStatus} />
            <StatusBadge status={carrier.safetyRating} />
          </View>
        </View>

        {/* Vetting Evaluation */}
        {vetting && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Vetting Evaluation</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <StatusBadge status={vetting.overallStatus} />
              <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "500" }}>
                {vetting.isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"}
              </Text>
            </View>
            <Text style={styles.muted}>Rule Version: {vetting.ruleVersion}</Text>
            <Text style={styles.muted}>Evaluated: {new Date(vetting.evaluatedAt).toLocaleString()}</Text>
            <View style={{ marginTop: 12 }}>
              <Text style={styles.sectionTitle}>Checks ({vetting.summary.passedChecks}/{vetting.summary.totalChecks} passed)</Text>
              {vetting.checks.map((check: any, idx: number) => (
                <View key={idx} style={[styles.card, { marginTop: 8, backgroundColor: "#0a1220" }]}>
                  <View style={styles.row}>
                    <Text style={{ color: "#e6edf8", fontSize: 13, fontWeight: "600" }}>
                      {check.ruleName}
                    </Text>
                    <StatusBadge status={check.status} />
                  </View>
                  <Text style={[styles.muted, { marginTop: 4, fontSize: 12 }]}>{check.notes}</Text>
                  <Text style={{ ...styles.muted, fontSize: 11, marginTop: 2 }}>
                    Source: {check.evidence?.source} • {new Date(check.evidence?.timestamp).toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Identity & Authority */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Identity & Authority</Text>
          <DataPoint label="Legal Name" value={carrier.legalName} />
          {carrier.dbaName && <DataPoint label="DBA Name" value={carrier.dbaName} />}
          <DataPoint label="USDOT Number" value={carrier.dotNumber} mono />
          <DataPoint label="MC Number" value={carrier.mcNumber} mono />
          <DataPoint label="Authority Status" value={carrier.authorityStatus} />
          <DataPoint label="Authority Grant Date" value={carrier.authorityGrantDate ? new Date(carrier.authorityGrantDate).toLocaleDateString() : "—"} />
          <DataPoint label="Safety Rating" value={carrier.safetyRating} />
        </View>

        {/* Contact & Address */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Contact & Address</Text>
          <DataPoint label="Phone" value={carrier.contact?.phone} />
          <DataPoint label="Email" value={carrier.contact?.email} />
          {fullAddress && (
            <>
              <DataPoint label="Address" value={fullAddress} />
              <Pressable 
                onPress={() => handleMaps(fullAddress)}
                style={{ marginTop: 8, paddingVertical: 8 }}
                android_ripple={{ color: "#3b82f6" }}
              >
                <Text style={{ color: "#3b82f6", fontSize: 13, fontWeight: "600" }}>
                  Open in Maps
                </Text>
              </Pressable>
            </>
          )}
          {carrier.contact?.phone && (
            <Pressable 
              onPress={() => handleCall(carrier.contact!.phone!)}n              style={{ marginTop: 8, paddingVertical: 8 }}
              android_ripple={{ color: "#3b82f6" }}
            >
              <Text style={{ color: "#3b82f6", fontSize: 13, fontWeight: "600" }}>
                Call Carrier
              </Text>
            </Pressable>
          )}
          {carrier.contact?.email && (
            <Pressable 
              onPress={() => handleEmail(carrier.contact!.email!)}n              style={{ marginTop: 8, paddingVertical: 8 }}
              android_ripple={{ color: "#3b82f6" }}
            >
              <Text style={{ color: "#3b82f6", fontSize: 13, fontWeight: "600" }}>
                Email Carrier
              </Text>
            </Pressable>
          )}
        </View>

        {/* Equipment */}
        {carrier.equipment && carrier.equipment.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Equipment ({carrier.equipment.length})</Text>
            {carrier.equipment.map((eq: any, idx: number) => (
              <View key={idx} style={{ marginBottom: 12, padding: 12, backgroundColor: "#0a1220", borderRadius: 8, borderWidth: 1, borderColor: "#25334f" }}>
                <View style={styles.row}>
                  <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "600" }}>
                    {eq.type || "Equipment"} #{eq.unitNumber || idx + 1}
                  </Text>
                  <StatusBadge status={eq.status} />
                </View>
                <Text style={styles.muted}>{eq.year} {eq.make} {eq.model}</Text>
                {eq.vin && <Text style={[styles.mono, styles.muted]}>VIN: {eq.vin}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Drivers */}
        {carrier.drivers && carrier.drivers.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Drivers ({carrier.drivers.length})</Text>
            {carrier.drivers.map((driver: any, idx: number) => (
              <View key={idx} style={{ marginBottom: 12, padding: 12, backgroundColor: "#0a1220", borderRadius: 8, borderWidth: 1, borderColor: "#25334f" }}>
                <View style={styles.row}>
                  <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "600" }}>{driver.name}</Text>
                  <StatusBadge status={driver.status} />
                </View>
                {driver.cdlNumber && <Text style={[styles.mono, styles.muted]}>CDL: {driver.cdlNumber} ({driver.cdlClass})</Text>}
                {driver.medicalExpiration && (
                  <Text style={styles.muted}>Medical Expires: {new Date(driver.medicalExpiration).toLocaleDateString()}</Text>
                )}
                {driver.cdlExpiration && (
                  <Text style={styles.muted}>CDL Expires: {new Date(driver.cdlExpiration).toLocaleDateString()}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Documents */}
        {carrier.documents && carrier.documents.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Documents ({carrier.documents.length})</Text>
            {carrier.documents.map((doc: any, idx: number) => (
              <View key={idx} style={{ marginBottom: 12, padding: 12, backgroundColor: "#0a1220", borderRadius: 8, borderWidth: 1, borderColor: "#25334f" }}>
                <View style={styles.row}>
                  <Text style={{ color: "#e6edf8", fontSize: 14, fontWeight: "600" }}>{doc.type}</Text>
                  <StatusBadge status={doc.verificationStatus} />
                </View>
                <Text style={styles.muted}>Provider: {doc.provider || "—"}</Text>
                {doc.policyNumber && <Text style={[styles.mono, styles.muted]}>Policy: {doc.policyNumber}</Text>}
                {doc.expirationDate && (
                  <Text style={styles.muted}>Expires: {new Date(doc.expirationDate).toLocaleDateString()}</Text>
                )}
                {doc.verificationStatus === "VERIFIED" && doc.verifiedBy && (
                  <Text style={{ ...styles.muted, color: "#4ade80" }}>
                    Verified by {doc.verifiedBy} on {doc.verifiedAt ? new Date(doc.verifiedAt).toLocaleDateString() : "—"}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
