import { useCallback, useEffect, useState } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '@/components/AuthContext';
import {
  computeMargin,
  formatMoney,
  sortStops,
  tenderStatusLabel,
  marginTone,
} from '@/lib/crmTmsLogic';
import { tmsApi, type Financials, type LoadStatus, type Stop, type Tender, type LoadEvent } from '@/components/api';
import { DataPoint, StatusBadge, styles } from '@/components/ui';

const STOP_TRANSITIONS: Record<Stop['status'], Stop['status'][]> = {
  pending: ['arrived', 'skipped'],
  arrived: ['departed', 'skipped'],
  departed: ['completed'],
  completed: [],
  skipped: [],
};

const TMS_TABS = [
  { key: 'stops' as const, label: 'Stops' },
  { key: 'tenders' as const, label: 'Tenders' },
  { key: 'activity' as const, label: 'Activity' },
  { key: 'financials' as const, label: 'Financials' },
] as const;

type TmsTabKey = (typeof TMS_TABS)[number]['key'];

export default function TmsLoadScreen() {
  const { loadId } = useLocalSearchParams() as { loadId: string };
  const id = (loadId as unknown as string) || '';
  const { token } = useAuth();

  const [load, setLoad] = useState<{ id: string; loadNumber: string; status: string } | null>(null);
  const [financials, setFinancials] = useState<Financials | null>(null);
  const [stops, setStops] = useState<Stop[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [events, setEvents] = useState<LoadEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTenderRate, setNewTenderRate] = useState('');
  const [creatingTender, setCreatingTender] = useState(false);
  const [activeTab, setActiveTab] = useState<TmsTabKey>('stops');
  const [financeForm, setFinanceForm] = useState({
    customerRate: '',
    carrierCost: '',
    accessorials: '',
    notes: '',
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
      setError('Enter a valid rate offered.');
      return;
    }
    setCreatingTender(true);
    setError(null);
    try {
      setError('Please select a carrier first (carrier picker not yet implemented).');
    } catch (err: any) {
      setError(err?.message || 'Failed to create tender.');
    } finally {
      setCreatingTender(false);
    }
  }

  async function handleTenderRespond(tenderId: string, response: 'accepted' | 'rejected') {
    if (!id || !token) return;
    try {
      const status = response === 'accepted' ? 'accepted' : 'rejected';
      await tmsApi.updateTenderStatus(tenderId, { status }, token);
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to respond to tender.');
    }
  }

  async function handleStopTransition(stopId: string, newStatus: Stop['status']) {
    if (!id || !token) return;
    try {
      await tmsApi.setStopStatus(stopId, { status: newStatus }, token);
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to update stop status.');
    }
  }

  async function handleLoadStatusUpdate(newStatus: LoadStatus) {
    if (!id || !token) return;
    try {
      await tmsApi.updateLoadStatus(id, { status: newStatus }, token);
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to update load status.');
    }
  }

  async function handleSaveFinancials() {
    if (!id || !token || savingFinancials) return;
    const customerRate = Number(financeForm.customerRate);
    const carrierCost = Number(financeForm.carrierCost);
    const accessorials = Number(financeForm.accessorials) || 0;
    if (!Number.isFinite(customerRate) || customerRate <= 0) {
      setError('Enter a valid customer rate.');
      return;
    }
    if (!Number.isFinite(carrierCost) || carrierCost < 0) {
      setError('Enter a valid carrier cost.');
      return;
    }
    setSavingFinancials(true);
    setError(null);
    try {
      await tmsApi.updateFinancials(id, {
        customerRate,
        carrierCost,
        accessorials,
        notes: financeForm.notes,
      }, token);
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to save financials.');
    } finally {
      setSavingFinancials(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size='large' color='#3b82f6' />
        <Text style={{ marginTop: 12, color: '#8aa0c7' }}>Loading operations...</Text>
      </View>
    );
  }

  if (error && !load) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: '#f87171', marginBottom: 12 }}>{error}</Text>
        <Pressable style={styles.primaryButton} onPress={loadData}>
          <Text style={styles.primaryButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (!load) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: '#8aa0c7' }}>No load data found.</Text>
      </View>
    );
  }

  const previewMargin = computeMargin({
    customerRate: Number(financeForm.customerRate) || 0,
    carrierCost: Number(financeForm.carrierCost) || 0,
    accessorials: Number(financeForm.accessorials) || 0,
  });
  const marginToneResult = marginTone(previewMargin.marginPct);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.loadNumber}>Load {load.loadNumber}</Text>
          <StatusBadge status={load.status as LoadStatus} />
        </View>

        <View style={styles.tabBar}>
          {TMS_TABS.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tab,
                activeTab === tab.key && styles.tabActive,
              ]}
            >
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === tab.key && styles.tabLabelActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === 'stops' && (
          <View style={styles.tabContent}>
            {stops.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No stops yet.</Text>
                <Text style={styles.emptySubtext}>Stops will appear when the load is assigned.</Text>
              </View>
            ) : (
              <FlatList
                data={stops}
                keyExtractor={(s) => s._id || s.id || ''}
                renderItem={({ item }) => (
                  <View style={styles.stopCard}>
                    <View style={styles.stopHeader}>
                      <Text style={styles.stopSequence}>#{item.sequence}</Text>
                      <Text style={styles.stopType}>{item.type === 'pickup' ? 'Pickup' : 'Delivery'}</Text>
                      <StatusBadge status={item.status} />
                    </View>
                    <Text style={styles.stopLocation}>{item.location?.name ?? 'Unknown location'}</Text>
                    {item.appointmentStart && item.appointmentEnd && (
                      <Text style={styles.stopWindow}>
                        {new Date(item.appointmentStart).toLocaleString()} - {new Date(item.appointmentEnd).toLocaleString()}
                      </Text>
                    )}
                    {STOP_TRANSITIONS[item.status].length > 0 && (
                      <View style={styles.stopActions}>
                        {STOP_TRANSITIONS[item.status].map((next) => (
                          <Pressable
                            key={next}
                            onPress={() => handleStopTransition(item._id || item.id || '', next)}
                            style={styles.stopActionButton}
                          >
                            <Text style={styles.stopActionLabel}>{next.charAt(0).toUpperCase() + next.slice(1)}</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              />
            )}
          </View>
        )}

        {activeTab === 'tenders' && (
          <View style={styles.tabContent}>
            <View style={styles.tenderCreate}>
              <Text style={styles.sectionTitle}>Create Tender</Text>
              <TextInput
                style={styles.input}
                value={newTenderRate}
                onChangeText={setNewTenderRate}
                placeholder='Rate offered (e.g., 2500)'
                keyboardType='numeric'
                placeholderTextColor='#5b6b87'
              />
              <Pressable
                style={[styles.primaryButton, { marginTop: 8 }]}
                onPress={handleTenderCreate}
                disabled={creatingTender}
              >
                <Text style={styles.primaryButtonText}>
                  {creatingTender ? 'Creating...' : 'Create Tender'}
                </Text>
              </Pressable>
            </View>

            {tenders.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No tenders yet.</Text>
              </View>
            ) : (
              <FlatList
                data={tenders}
                keyExtractor={(t) => t._id || t.id || ''}
                renderItem={({ item }) => (
                  <View style={styles.tenderCard}>
                    <View style={styles.tenderHeader}>
                      <Text style={styles.tenderCarrier}>{item.carrierName}</Text>
                      <StatusBadge status={item.status} />
                    </View>
                    <Text style={styles.tenderRate}>Rate: {formatMoney(item.rateOffered)}</Text>
                    {item.status === 'pending' && (
                      <View style={styles.tenderActions}>
                        <Pressable
                          onPress={() => handleTenderRespond(item._id || item.id || '', 'accepted')}
                          style={styles.primaryButton}
                        >
                          <Text style={styles.primaryButtonText}>Accept</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleTenderRespond(item._id || item.id || '', 'rejected')}
                          style={styles.dangerButton}
                        >
                          <Text style={styles.primaryButtonText}>Reject</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                )}
              />
            )}
          </View>
        )}

        {activeTab === 'activity' && (
          <View style={styles.tabContent}>
            {events.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No activity yet.</Text>
              </View>
            ) : (
              <FlatList
                data={events}
                keyExtractor={(e) => e._id || e.id || ''}
                renderItem={({ item }) => (
                  <View style={styles.eventCard}>
                    <Text style={styles.eventSummary}>{item.summary}</Text>
                    {item.details && (
                      <Text style={styles.eventDetails}>
                        {JSON.stringify(item.details, null, 2)}
                      </Text>
                    )}
                    <Text style={styles.eventMeta}>
                      {item.occurredAt ? new Date(item.occurredAt).toLocaleString() : 'Unknown date'} {item.actorRole ?? 'System'}
                    </Text>
                  </View>
                )}
              />
            )}
          </View>
        )}

        {activeTab === 'financials' && (
          <View style={styles.tabContent}>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Current Financials</Text>
              {financials ? (
                <View>
                  <DataPoint label='Customer Rate' value={formatMoney(financials.customerRate)} />
                  <DataPoint label='Carrier Cost' value={formatMoney(financials.carrierCost)} />
                  <DataPoint label='Accessorials' value={formatMoney(financials.accessorials)} />
                  <DataPoint
                    label='Revenue'
                    value={formatMoney(financials.customerRate + (financials.accessorials || 0))}
                  />
                  <DataPoint
                    label='Margin'
                    value={formatMoney(financials.margin)}
                    mono={marginTone(financials.marginPct).tone === 'success'}
                  />
                  <DataPoint label='Margin %' value={financials.marginPct.toFixed(2) + '%'} />
                </View>
              ) : (
                <Text style={styles.emptyText}>No financials recorded.</Text>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Update Financials</Text>
              <form>
                <View style={styles.inputRow}>
                  <TextInput
                    style={[styles.input, { flex: 1, minWidth: 140 }]}
                    value={financeForm.customerRate}
                    onChangeText={(v) => setFinanceForm({ ...financeForm, customerRate: v })}
                    placeholder='Customer rate'
                    placeholderTextColor='#5b6b87'
                    keyboardType='numeric'
                  />
                  <TextInput
                    style={[styles.input, { flex: 1, minWidth: 140 }]}
                    value={financeForm.carrierCost}
                    onChangeText={(v) => setFinanceForm({ ...financeForm, carrierCost: v })}
                    placeholder='Carrier cost'
                    placeholderTextColor='#5b6b87'
                    keyboardType='numeric'
                  />
                  <TextInput
                    style={[styles.input, { flex: 1, minWidth: 140 }]}
                    value={financeForm.accessorials}
                    onChangeText={(v) => setFinanceForm({ ...financeForm, accessorials: v })}
                    placeholder='Accessorials'
                    placeholderTextColor='#5b6b87'
                    keyboardType='numeric'
                  />
                </View>

                <View style={{ padding: 12, backgroundColor: '#0a1220', borderRadius: 8, borderWidth: 1, borderColor: '#25334f', marginBottom: 12 }}>
                  <Text style={{ color: '#e6edf8', fontSize: 13, fontWeight: '600', marginBottom: 4 }}>Preview</Text>
                  <Text style={{ color: '#e6edf8', fontSize: 14 }}>
                    Revenue {formatMoney(previewMargin.revenue)} Margin {formatMoney(previewMargin.margin)} ({previewMargin.marginPct.toFixed(2)}%)
                  </Text>
                  <StatusBadge status={marginToneResult.tone === 'success' ? 'PASS' : marginToneResult.tone === 'danger' ? 'FAIL' : 'NEEDS_REVIEW'} style={{ marginTop: 8 }} />
                </View>

                <TextInput
                  style={[styles.input, { marginBottom: 12 }]}
                  value={financeForm.notes}
                  onChangeText={(v) => setFinanceForm({ ...financeForm, notes: v })}
                  placeholder='Notes'
                  placeholderTextColor='#5b6b87'
                />

                <Pressable
                  style={[styles.primaryButton, { marginTop: 8 }]}
                  onPress={handleSaveFinancials}
                  disabled={savingFinancials}
                >
                  <Text style={styles.primaryButtonText}>
                    {savingFinancials ? 'Saving...' : 'Save financials'}
                  </Text>
                </Pressable>
              </form>

              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Load Status</Text>
                {['POSTED', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].map((status) => (
                  <Pressable
                    key={status}
                    onPress={() => handleLoadStatusUpdate(status as LoadStatus)}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 12,
                      marginBottom: 6,
                      borderWidth: 1,
                      borderColor: load.status === status ? '#3b82f6' : '#25334f',
                      backgroundColor: load.status === status ? '#132444' : '#0e1628',
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Text style={{ color: load.status === status ? '#3b82f6' : '#e6edf8', fontWeight: '600' }}>
                      {status.replace(/_/g, ' ')}
                    </Text>
                    {load.status === status && <StatusBadge status='PASS' />}
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
