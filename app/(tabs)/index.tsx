import { supabase } from "@/lib/supabase";
import {
  formatCurrency,
  formatDateTime,
  getStatusColor,
  getTxLabel,
} from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { router } from "expo-router";
import { useCallback, useEffect } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PAGE_SIZE = 5;

export default function Dashboard() {
  const {
    session,
    profile,
    wallet,
    transactions,
    isWalletLoading,
    isTransactionsLoading,
    setWallet,
    setWalletLoading,
    setProfile,
    setTransactions,
    setTransactionsLoading,
  } = useAppStore();

  const fetchWalletAndProfile = useCallback(async () => {
    if (!session?.user) return;
    setWalletLoading(true);
    try {
      const [walletRes, profileRes] = await Promise.all([
        supabase
          .from("wallets")
          .select("*")
          .eq("user_id", session.user.id)
          .single(),
        supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single(),
      ]);
      if (walletRes.data) setWallet(walletRes.data);
      if (profileRes.data) setProfile(profileRes.data);
    } finally {
      setWalletLoading(false);
    }
  }, [session]);

  const fetchRecentTransactions = useCallback(async () => {
    if (!session?.user) return;
    setTransactionsLoading(true);
    try {
      const { data } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(PAGE_SIZE);
      if (data) setTransactions(data);
    } finally {
      setTransactionsLoading(false);
    }
  }, [session]);

  const onRefresh = useCallback(async () => {
    await Promise.all([fetchWalletAndProfile(), fetchRecentTransactions()]);
  }, [fetchWalletAndProfile, fetchRecentTransactions]);

  useEffect(() => {
    fetchWalletAndProfile();
    fetchRecentTransactions();
  }, []);

  const firstName = profile?.full_name?.split(" ")[0] ?? null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isWalletLoading}
            onRefresh={onRefresh}
            tintColor="#F5C518"
            colors={["#F5C518"]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            {isWalletLoading && !firstName ? (
              <View
                style={[
                  styles.skeleton,
                  { width: 160, height: 24, borderRadius: 6 },
                ]}
              />
            ) : (
              <Text style={styles.greeting}>
                Good day, {firstName ?? "there"} 👋
              </Text>
            )}
            <Text style={styles.subGreeting}>Ready to top up?</Text>
          </View>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>P</Text>
          </View>
        </View>

        {/* Wallet Card */}
        <View style={styles.walletCard}>
          <View style={styles.walletTop}>
            <Text style={styles.walletLabel}>Wallet Balance</Text>
            <View style={styles.walletBadge}>
              <Text style={styles.walletBadgeText}>● LIVE</Text>
            </View>
          </View>

          {isWalletLoading && !wallet ? (
            <View style={styles.balanceSkeleton} />
          ) : (
            <Text style={styles.balance}>
              {formatCurrency(wallet?.balance ?? 0)}
            </Text>
          )}

          <TouchableOpacity
            style={styles.fundBtn}
            onPress={() => router.push("/fund-wallet")}
            activeOpacity={0.85}
          >
            <Text style={styles.fundBtnText}>+ Fund Wallet</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("/airtime")}
              activeOpacity={0.8}
            >
              <View style={styles.actionIconBox}>
                <Text style={styles.actionIcon}>📞</Text>
              </View>
              <Text style={styles.actionLabel}>Buy Airtime</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("/data")}
              activeOpacity={0.8}
            >
              <View style={styles.actionIconBox}>
                <Text style={styles.actionIcon}>📶</Text>
              </View>
              <Text style={styles.actionLabel}>Buy Data</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("/fund-wallet")}
              activeOpacity={0.8}
            >
              <View style={styles.actionIconBox}>
                <Text style={styles.actionIcon}>💳</Text>
              </View>
              <Text style={styles.actionLabel}>Fund Wallet</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/transactions")}
            >
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {isTransactionsLoading && transactions.length === 0 ? (
            <>
              <TxSkeleton />
              <TxSkeleton />
              <TxSkeleton />
            </>
          ) : transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🧾</Text>
              <Text style={styles.emptyTitle}>No transactions yet</Text>
              <Text style={styles.emptySubtitle}>
                Buy airtime or data to see your history here
              </Text>
            </View>
          ) : (
            transactions.map((tx) => (
              <View key={tx.id} style={styles.txRow}>
                <View style={styles.txLeft}>
                  <View style={styles.txIconBox}>
                    <Text style={styles.txIcon}>
                      {tx.type === "airtime"
                        ? "📞"
                        : tx.type === "data"
                          ? "📶"
                          : "💳"}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.txLabel}>
                      {getTxLabel(tx.type, tx.network)}
                    </Text>
                    <Text style={styles.txDate}>
                      {formatDateTime(tx.created_at)}
                    </Text>
                  </View>
                </View>
                <View style={styles.txRight}>
                  <Text style={styles.txAmount}>
                    {tx.type === "wallet_fund" ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </Text>
                  <View
                    style={[
                      styles.txStatus,
                      {
                        backgroundColor: getStatusColor(tx.status) + "22",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.txStatusText,
                        { color: getStatusColor(tx.status) },
                      ]}
                    >
                      {tx.status}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function TxSkeleton() {
  return (
    <View style={styles.txRow}>
      <View style={styles.txLeft}>
        <View style={[styles.txIconBox, styles.skeleton]} />
        <View style={{ gap: 6 }}>
          <View
            style={[
              styles.skeleton,
              { width: 120, height: 14, borderRadius: 4 },
            ]}
          />
          <View
            style={[
              styles.skeleton,
              { width: 80, height: 11, borderRadius: 4 },
            ]}
          />
        </View>
      </View>
      <View
        style={[styles.skeleton, { width: 70, height: 16, borderRadius: 4 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  subGreeting: {
    fontSize: 13,
    color: "#666666",
    marginTop: 4,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F5C518",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#000000",
  },
  walletCard: {
    marginHorizontal: 24,
    backgroundColor: "#0F0F00",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#F5C51830",
    gap: 12,
  },
  walletTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  walletLabel: {
    fontSize: 13,
    color: "#888888",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  walletBadge: {
    backgroundColor: "#22C55E22",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  walletBadgeText: {
    fontSize: 10,
    color: "#22C55E",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  balance: {
    fontSize: 36,
    fontWeight: "800",
    color: "#F5C518",
    letterSpacing: -0.5,
  },
  balanceSkeleton: {
    height: 44,
    width: 180,
    backgroundColor: "#1A1A00",
    borderRadius: 8,
  },
  fundBtn: {
    backgroundColor: "#F5C518",
    borderRadius: 12,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  fundBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000000",
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 28,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  seeAll: {
    fontSize: 13,
    color: "#F5C518",
    fontWeight: "600",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: "#111111",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#1E1E1E",
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#1A1A00",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#F5C51830",
  },
  actionIcon: {
    fontSize: 22,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#CCCCCC",
    textAlign: "center",
  },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0D0D0D",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#1A1A1A",
  },
  txLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  txIconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#1A1A1A",
    alignItems: "center",
    justifyContent: "center",
  },
  txIcon: {
    fontSize: 18,
  },
  txLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  txDate: {
    fontSize: 11,
    color: "#555555",
    marginTop: 2,
  },
  txRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  txStatus: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  txStatusText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#555555",
    textAlign: "center",
    lineHeight: 20,
  },
  skeleton: {
    backgroundColor: "#1A1A1A",
  },
});
