import { supabase } from "@/lib/supabase";
import { formatCurrency, generatePaystackRef } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { usePaystack } from "react-native-paystack-webview";
import { SafeAreaView } from "react-native-safe-area-context";

const QUICK_AMOUNTS = [500, 1000, 2000, 5000, 10000, 20000];

export default function FundWallet() {
  const { session, wallet, updateBalance, prependTransaction } = useAppStore();
  const { popup } = usePaystack();

  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [errorModal, setErrorModal] = useState({ visible: false, message: "" });
  const [fundedAmount, setFundedAmount] = useState(0);

  const showError = (message: string) =>
    setErrorModal({ visible: true, message });

  const handleFund = () => {
    if (!selectedAmount) {
      showError("Please select an amount to fund.");
      return;
    }
    if (!session?.user?.email) {
      showError("Session expired. Please log in again.");
      return;
    }

    const reference = generatePaystackRef();

    popup.checkout({
      amount: selectedAmount * 100,
      email: session.user.email,
      reference,
      onSuccess: async (res: any) => {
        setLoading(true);
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          const response = await fetch(
            `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/verify-payment`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session?.access_token}`,
                apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
              },
              body: JSON.stringify({
                reference: res.transactionRef?.reference ?? reference,
                amount: selectedAmount,
              }),
            },
          );

          const data = await response.json();
          const error = response.ok
            ? null
            : new Error(data?.message ?? "Request failed");

          if (error) throw error;
          if (!data?.success)
            throw new Error(data?.message ?? "Verification failed.");

          setFundedAmount(selectedAmount);
          updateBalance(data.newBalance);
          prependTransaction(data.transaction);
          setSuccessModal(true);
        } catch (err: any) {
          showError(
            err.message ??
              "Payment received but verification failed. Contact support with your reference: " +
                reference,
          );
        } finally {
          setLoading(false);
        }
      },
      onCancel: () => {
        // User closed Paystack — no action needed
      },
    });
  };

  const handleSuccessDone = () => {
    setSuccessModal(false);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>Fund Wallet</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Balance */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Text style={styles.balanceValue}>
            {formatCurrency(wallet?.balance ?? 0)}
          </Text>
        </View>

        {/* Amount Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Amount</Text>
          <View style={styles.amountsGrid}>
            {QUICK_AMOUNTS.map((amt) => (
              <TouchableOpacity
                key={amt}
                style={[
                  styles.amountCard,
                  selectedAmount === amt && styles.amountCardSelected,
                ]}
                onPress={() => setSelectedAmount(amt)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.amountCardText,
                    selectedAmount === amt && styles.amountCardTextSelected,
                  ]}
                >
                  {formatCurrency(amt)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💳 Payments powered by Paystack. Your card details are never stored
            on PayLite.
          </Text>
        </View>

        {/* Summary */}
        {selectedAmount && (
          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Amount</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(selectedAmount)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Wallet After</Text>
              <Text style={[styles.summaryValue, { color: "#22C55E" }]}>
                {formatCurrency((wallet?.balance ?? 0) + selectedAmount)}
              </Text>
            </View>
          </View>
        )}

        {/* Fund Button */}
        <TouchableOpacity
          style={[
            styles.fundBtn,
            (!selectedAmount || loading) && styles.fundBtnDisabled,
          ]}
          onPress={handleFund}
          disabled={!selectedAmount || loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.fundBtnText}>
              {selectedAmount
                ? `Pay ${formatCurrency(selectedAmount)} via Paystack`
                : "Select an Amount"}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={successModal}
        transparent
        animationType="fade"
        onRequestClose={handleSuccessDone}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.successIcon}>🎉</Text>
            <Text style={styles.modalTitle}>Wallet Funded!</Text>
            <Text style={styles.successMessage}>
              {formatCurrency(fundedAmount)} has been added to your wallet.
            </Text>
            <Text style={styles.successBalance}>
              New Balance: {formatCurrency(wallet?.balance ?? 0)}
            </Text>
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={handleSuccessDone}
              activeOpacity={0.85}
            >
              <Text style={styles.modalBtnText}>Done</Text>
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.modalTitle}>Something went wrong</Text>
            <Text style={styles.errorMessage}>{errorModal.message}</Text>
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={() => setErrorModal({ visible: false, message: "" })}
            >
              <Text style={styles.modalBtnText}>Okay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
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
  scroll: {
    paddingHorizontal: 24,
    paddingBottom: 48,
    gap: 20,
  },
  balanceCard: {
    backgroundColor: "#0F0F00",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#F5C51830",
    gap: 6,
  },
  balanceLabel: {
    fontSize: 12,
    color: "#888888",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  balanceValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#F5C518",
    letterSpacing: -0.5,
  },
  section: { gap: 12 },
  sectionTitle: { fontSize: 14, fontWeight: "600", color: "#AAAAAA" },
  amountsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  amountCard: {
    width: "30%",
    backgroundColor: "#111111",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1E1E1E",
  },
  amountCardSelected: {
    backgroundColor: "#1A1A00",
    borderColor: "#F5C518",
  },
  amountCardText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#888888",
  },
  amountCardTextSelected: {
    color: "#F5C518",
    fontWeight: "700",
  },
  infoBox: {
    backgroundColor: "#0A0A1A",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#1A1A33",
  },
  infoText: {
    fontSize: 13,
    color: "#5555AA",
    lineHeight: 20,
  },
  summaryBox: {
    backgroundColor: "#0D0D0D",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#1A1A1A",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#1A1A1A",
  },
  summaryLabel: { fontSize: 13, color: "#666666" },
  summaryValue: { fontSize: 13, fontWeight: "700", color: "#FFFFFF" },
  fundBtn: {
    backgroundColor: "#F5C518",
    borderRadius: 14,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  fundBtnDisabled: { opacity: 0.4 },
  fundBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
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
  successIcon: { fontSize: 48 },
  errorIcon: { fontSize: 40 },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#FFFFFF" },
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
  modalBtn: {
    backgroundColor: "#F5C518",
    borderRadius: 12,
    height: 48,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  modalBtnText: { fontSize: 15, fontWeight: "700", color: "#000000" },
});
