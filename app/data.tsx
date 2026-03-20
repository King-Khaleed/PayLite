import {
  detectNetwork,
  formatPhone,
  isValidNigerianPhone,
  NETWORKS,
  type NetworkKey,
} from "@/constants/networks";
import { supabase } from "@/lib/supabase";
import { formatCurrency, generateRequestId } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

interface DataPlan {
  variation_code: string;
  name: string;
  variation_amount: string;
  fixedPrice: string;
}

export default function BuyData() {
  const { session, wallet, updateBalance, prependTransaction } = useAppStore();

  const [phone, setPhone] = useState("");
  const [network, setNetwork] = useState<NetworkKey | null>(null);
  const [networkOverride, setNetworkOverride] = useState(false);
  const [plans, setPlans] = useState<DataPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [plansLoading, setPlansLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [plansModal, setPlansModal] = useState(false);

  const [confirmModal, setConfirmModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [errorModal, setErrorModal] = useState({ visible: false, message: "" });

  const showError = (message: string) =>
    setErrorModal({ visible: true, message });

  // Auto-detect network
  useEffect(() => {
    if (networkOverride) return;
    if (phone.length >= 4) {
      const detected = detectNetwork(phone);
      if (detected) setNetwork(detected);
    } else {
      if (!networkOverride) setNetwork(null);
    }
  }, [phone]);

  // Fetch plans when network changes
  useEffect(() => {
    if (!network) return;
    fetchPlans(network);
  }, [network]);

  const fetchPlans = async (net: NetworkKey) => {
    setPlansLoading(true);
    setSelectedPlan(null);
    try {
      const { data, error } = await supabase.functions.invoke("buy-data", {
        body: { action: "get_plans", serviceID: NETWORKS[net].dataServiceID },
      });
      if (error) throw error;
      setPlans(data?.plans ?? []);
    } catch {
      setPlans([]);
    } finally {
      setPlansLoading(false);
    }
  };

  const validate = (): boolean => {
    if (!isValidNigerianPhone(phone)) {
      showError("Enter a valid Nigerian phone number e.g. 08011111111");
      return false;
    }
    if (!network) {
      showError("Could not detect network. Please select manually.");
      return false;
    }
    if (!selectedPlan) {
      showError("Please select a data plan.");
      return false;
    }
    const amt = parseFloat(selectedPlan.variation_amount);
    if (!wallet || wallet.balance < amt) {
      showError(
        `Insufficient wallet balance. Your balance is ${formatCurrency(
          wallet?.balance ?? 0,
        )}. Please fund your wallet.`,
      );
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setConfirmModal(true);
  };

  const handleConfirm = async () => {
    setConfirmModal(false);
    setLoading(true);
    try {
      const requestId = generateRequestId();
      const cleanPhone = formatPhone(phone);
      const net = NETWORKS[network!];

      const { data, error } = await supabase.functions.invoke("buy-data", {
        body: {
          action: "purchase",
          phone: cleanPhone,
          serviceID: net.dataServiceID,
          variation_code: selectedPlan!.variation_code,
          amount: parseFloat(selectedPlan!.variation_amount),
          network: network,
          requestId,
        },
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.message ?? "Purchase failed.");

      updateBalance(data.newBalance);
      prependTransaction(data.transaction);
      setSuccessModal(true);
    } catch (err: any) {
      showError(err.message ?? "Purchase failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessDone = () => {
    setSuccessModal(false);
    router.back();
  };

  const selectedNetwork = network ? NETWORKS[network] : null;
  const planAmount = selectedPlan
    ? parseFloat(selectedPlan.variation_amount)
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.backIcon}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.heading}>Buy Data</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Wallet Balance */}
          <View style={styles.balanceRow}>
            <Text style={styles.balanceLabel}>Wallet Balance</Text>
            <Text style={styles.balanceValue}>
              {formatCurrency(wallet?.balance ?? 0)}
            </Text>
          </View>

          {/* Phone Input */}
          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.phoneRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="08011111111"
                placeholderTextColor="#444"
                value={phone}
                onChangeText={(t) => {
                  setPhone(t);
                  setNetworkOverride(false);
                }}
                keyboardType="phone-pad"
                maxLength={11}
              />
              {selectedNetwork && (
                <View
                  style={[
                    styles.networkBadge,
                    { borderColor: selectedNetwork.color + "66" },
                  ]}
                >
                  <Text
                    style={[
                      styles.networkBadgeText,
                      { color: selectedNetwork.color },
                    ]}
                  >
                    {selectedNetwork.label}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Network Selector */}
          <View style={styles.field}>
            <Text style={styles.label}>Network</Text>
            <View style={styles.networksRow}>
              {(Object.keys(NETWORKS) as NetworkKey[]).map((key) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.networkBtn,
                    network === key && {
                      borderColor: NETWORKS[key].color,
                      backgroundColor: NETWORKS[key].color + "15",
                    },
                  ]}
                  onPress={() => {
                    setNetwork(key);
                    setNetworkOverride(true);
                  }}
                >
                  <Text
                    style={[
                      styles.networkBtnText,
                      network === key && { color: NETWORKS[key].color },
                    ]}
                  >
                    {NETWORKS[key].label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Plan Selector */}
          <View style={styles.field}>
            <Text style={styles.label}>Data Plan</Text>
            <TouchableOpacity
              style={[
                styles.planSelector,
                !network && styles.planSelectorDisabled,
              ]}
              onPress={() => {
                if (network) setPlansModal(true);
              }}
              disabled={!network}
              activeOpacity={0.8}
            >
              {plansLoading ? (
                <ActivityIndicator size="small" color="#F5C518" />
              ) : selectedPlan ? (
                <View style={styles.planSelectorSelected}>
                  <Text style={styles.planSelectorName}>
                    {selectedPlan.name}
                  </Text>
                  <Text style={styles.planSelectorAmount}>
                    {formatCurrency(parseFloat(selectedPlan.variation_amount))}
                  </Text>
                </View>
              ) : (
                <Text style={styles.planSelectorPlaceholder}>
                  {network ? "Tap to select a plan" : "Select network first"}
                </Text>
              )}
              <Text style={styles.planSelectorChevron}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              (loading || !phone || !selectedPlan || !network) &&
                styles.submitBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading || !phone || !selectedPlan || !network}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.submitBtnText}>
                {selectedPlan
                  ? `Buy ${selectedPlan.name} — ${formatCurrency(planAmount)}`
                  : "Buy Data"}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Plans Bottom Sheet Modal */}
      <Modal
        visible={plansModal}
        transparent
        animationType="slide"
        onRequestClose={() => setPlansModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.plansSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.plansSheetTitle}>
              {selectedNetwork?.label} Data Plans
            </Text>
            {plansLoading ? (
              <View style={styles.plansLoader}>
                <ActivityIndicator color="#F5C518" size="large" />
                <Text style={styles.plansLoaderText}>
                  Fetching live plans...
                </Text>
              </View>
            ) : plans.length === 0 ? (
              <View style={styles.plansLoader}>
                <Text style={styles.plansLoaderText}>
                  No plans available. Try another network.
                </Text>
              </View>
            ) : (
              <FlatList
                data={plans}
                keyExtractor={(item, index) =>
                  `${item.variation_code}_${index}`
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingBottom: 32 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.planItem,
                      selectedPlan?.variation_code === item.variation_code &&
                        styles.planItemSelected,
                    ]}
                    onPress={() => {
                      setSelectedPlan(item);
                      setPlansModal(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.planItemName}>{item.name}</Text>
                    <Text style={styles.planItemAmount}>
                      {formatCurrency(parseFloat(item.variation_amount))}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Confirm Modal */}
      <Modal
        visible={confirmModal}
        transparent
        animationType="slide"
        onRequestClose={() => setConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.modalTitle}>Confirm Purchase</Text>
            <View style={styles.confirmDetails}>
              <ConfirmRow label="Phone" value={formatPhone(phone)} />
              <ConfirmRow
                label="Network"
                value={selectedNetwork?.label ?? "—"}
              />
              <ConfirmRow label="Plan" value={selectedPlan?.name ?? "—"} />
              <ConfirmRow
                label="Amount"
                value={formatCurrency(planAmount)}
                highlight
              />
              <ConfirmRow
                label="Wallet After"
                value={formatCurrency((wallet?.balance ?? 0) - planAmount)}
              />
            </View>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={handleConfirm}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmBtnText}>Confirm & Pay</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setConfirmModal(false)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal
        visible={successModal}
        transparent
        animationType="fade"
        onRequestClose={handleSuccessDone}
      >
        <View style={styles.centeredOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.modalTitle}>Data Purchased!</Text>
            <Text style={styles.successMessage}>
              {selectedPlan?.name} sent to {formatPhone(phone)}
            </Text>
            <Text style={styles.successBalance}>
              New Balance: {formatCurrency(wallet?.balance ?? 0)}
            </Text>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={handleSuccessDone}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal
        visible={errorModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setErrorModal({ visible: false, message: "" })}
      >
        <View style={styles.centeredOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalErrorIcon}>⚠️</Text>
            <Text style={styles.modalTitle}>Purchase Failed</Text>
            <Text style={styles.errorMessage}>{errorModal.message}</Text>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => setErrorModal({ visible: false, message: "" })}
            >
              <Text style={styles.confirmBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function ConfirmRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.confirmRow}>
      <Text style={styles.confirmRowLabel}>{label}</Text>
      <Text
        style={[
          styles.confirmRowValue,
          highlight && styles.confirmRowHighlight,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
  },
  backIcon: { fontSize: 16, color: "#FFFFFF" },
  heading: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  scroll: { paddingHorizontal: 24, paddingBottom: 40, gap: 20 },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0F0F00",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#F5C51830",
  },
  balanceLabel: { fontSize: 13, color: "#888888" },
  balanceValue: { fontSize: 16, fontWeight: "700", color: "#F5C518" },
  field: { gap: 8 },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#777777",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "#111111",
    borderWidth: 1,
    borderColor: "#222222",
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#FFFFFF",
  },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  networkBadge: {
    paddingHorizontal: 12,
    height: 52,
    justifyContent: "center",
    backgroundColor: "#111111",
    borderWidth: 1,
    borderRadius: 12,
  },
  networkBadgeText: { fontSize: 13, fontWeight: "700" },
  networksRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  networkBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#111111",
    borderWidth: 1,
    borderColor: "#222222",
  },
  networkBtnText: { fontSize: 13, fontWeight: "600", color: "#666666" },
  planSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#111111",
    borderWidth: 1,
    borderColor: "#222222",
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
  },
  planSelectorDisabled: { opacity: 0.4 },
  planSelectorSelected: { flex: 1, gap: 2 },
  planSelectorName: { fontSize: 14, color: "#FFFFFF", fontWeight: "600" },
  planSelectorAmount: { fontSize: 12, color: "#F5C518" },
  planSelectorPlaceholder: { fontSize: 14, color: "#444444" },
  planSelectorChevron: { fontSize: 22, color: "#444444" },
  submitBtn: {
    backgroundColor: "#F5C518",
    borderRadius: 14,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "flex-end",
  },
  centeredOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  plansSheet: {
    backgroundColor: "#0D0D0D",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "80%",
    borderWidth: 1,
    borderColor: "#1A1A1A",
  },
  plansSheetTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  plansLoader: {
    paddingVertical: 48,
    alignItems: "center",
    gap: 12,
  },
  plansLoaderText: { fontSize: 14, color: "#666666" },
  planItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#111111",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#1E1E1E",
  },
  planItemSelected: {
    borderColor: "#F5C518",
    backgroundColor: "#1A1A00",
  },
  planItemName: { fontSize: 14, color: "#FFFFFF", fontWeight: "500", flex: 1 },
  planItemAmount: { fontSize: 14, color: "#F5C518", fontWeight: "700" },
  modalSheet: {
    backgroundColor: "#0D0D0D",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    gap: 14,
    borderWidth: 1,
    borderColor: "#1A1A1A",
  },
  modalBox: {
    backgroundColor: "#111111",
    borderRadius: 20,
    padding: 28,
    width: "100%",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#222222",
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#333333",
    alignSelf: "center",
    marginBottom: 4,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" },
  confirmDetails: {
    backgroundColor: "#111111",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#1E1E1E",
  },
  confirmRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#1A1A1A",
  },
  confirmRowLabel: { fontSize: 13, color: "#666666" },
  confirmRowValue: { fontSize: 13, fontWeight: "600", color: "#FFFFFF" },
  confirmRowHighlight: { color: "#F5C518", fontSize: 15, fontWeight: "700" },
  confirmBtn: {
    backgroundColor: "#F5C518",
    borderRadius: 12,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtnText: { fontSize: 15, fontWeight: "700", color: "#000000" },
  cancelBtn: {
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: { fontSize: 15, fontWeight: "600", color: "#AAAAAA" },
  successIcon: { fontSize: 48 },
  modalErrorIcon: { fontSize: 40 },
  successMessage: {
    fontSize: 14,
    color: "#888888",
    textAlign: "center",
    lineHeight: 22,
  },
  successBalance: { fontSize: 14, color: "#F5C518", fontWeight: "600" },
  errorMessage: {
    fontSize: 14,
    color: "#888888",
    textAlign: "center",
    lineHeight: 22,
  },
});
