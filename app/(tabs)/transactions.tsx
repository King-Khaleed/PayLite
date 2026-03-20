import { supabase } from "@/lib/supabase";
import {
  formatCurrency,
  formatDateTime,
  getStatusColor,
  getTxIcon,
  getTxLabel,
} from "@/lib/utils";
import type { Transaction } from "@/store/useAppStore";
import { useAppStore } from "@/store/useAppStore";
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
const PAGE_SIZE = 20;

export default function Transactions() {
  const {
    session,
    transactions,
    isTransactionsLoading,
    hasMoreTransactions,
    transactionsPage,
    setTransactions,
    appendTransactions,
    setTransactionsLoading,
    setTransactionsPage,
    setHasMoreTransactions,
  } = useAppStore();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const fetchTransactions = useCallback(
    async (page: number, replace: boolean) => {
      if (!session?.user) return;
      setTransactionsLoading(true);
      try {
        const from = page * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;
        const { data } = await supabase
          .from("transactions")
          .select("*")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false })
          .range(from, to);

        if (data) {
          if (replace) {
            setTransactions(data);
          } else {
            appendTransactions(data);
          }
          setHasMoreTransactions(data.length === PAGE_SIZE);
          setTransactionsPage(page);
        }
      } finally {
        setTransactionsLoading(false);
      }
    },
    [session],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTransactions(0, true);
    setRefreshing(false);
  }, [fetchTransactions]);

  const onEndReached = useCallback(() => {
    if (!isTransactionsLoading && hasMoreTransactions) {
      fetchTransactions(transactionsPage + 1, false);
    }
  }, [isTransactionsLoading, hasMoreTransactions, transactionsPage]);

  useEffect(() => {
    fetchTransactions(0, true);
  }, []);

  const renderItem = ({ item }: { item: Transaction }) => (
    <TouchableOpacity
      style={styles.txRow}
      activeOpacity={0.75}
      onPress={() => setSelectedTx(item)}
    >
      <View style={styles.txLeft}>
        <View style={styles.txIconBox}>
          <Text style={styles.txIcon}>{getTxIcon(item.type)}</Text>
        </View>
        <View>
          <Text style={styles.txLabel}>
            {getTxLabel(item.type, item.network)}
          </Text>
          <Text style={styles.txPhone}>{item.phone || "—"}</Text>
          <Text style={styles.txDate}>{formatDateTime(item.created_at)}</Text>
        </View>
      </View>
      <View style={styles.txRight}>
        <Text style={styles.txAmount}>
          {item.type === "wallet_fund" ? "+" : "-"}
          {formatCurrency(item.amount)}
        </Text>
        <View
          style={[
            styles.txStatusBadge,
            { backgroundColor: getStatusColor(item.status) + "22" },
          ]}
        >
          <Text
            style={[
              styles.txStatusText,
              { color: getStatusColor(item.status) },
            ]}
          >
            {item.status}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!isTransactionsLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <Text style={styles.footerLoaderText}>Loading more...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isTransactionsLoading) return <SkeletonList />;
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>🧾</Text>
        <Text style={styles.emptyTitle}>No transactions yet</Text>
        <Text style={styles.emptySubtitle}>
          Your transaction history will appear here after your first purchase
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>Transaction History</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#F5C518"
            colors={["#F5C518"]}
          />
        }
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />

      {/* Transaction Detail Modal */}
      <Modal
        visible={!!selectedTx}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedTx(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {/* Handle */}
            <View style={styles.sheetHandle} />

            {selectedTx && (
              <>
                {/* Status Icon */}
                <View
                  style={[
                    styles.detailIconBox,
                    {
                      backgroundColor: getStatusColor(selectedTx.status) + "22",
                      borderColor: getStatusColor(selectedTx.status) + "44",
                    },
                  ]}
                >
                  <Text style={styles.detailIcon}>
                    {getTxIcon(selectedTx.type)}
                  </Text>
                </View>

                <Text style={styles.detailType}>
                  {getTxLabel(selectedTx.type, selectedTx.network)}
                </Text>

                <Text
                  style={[
                    styles.detailAmount,
                    {
                      color:
                        selectedTx.type === "wallet_fund"
                          ? "#22C55E"
                          : "#F5C518",
                    },
                  ]}
                >
                  {selectedTx.type === "wallet_fund" ? "+" : "-"}
                  {formatCurrency(selectedTx.amount)}
                </Text>

                <View
                  style={[
                    styles.detailStatusBadge,
                    {
                      backgroundColor: getStatusColor(selectedTx.status) + "22",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.detailStatusText,
                      { color: getStatusColor(selectedTx.status) },
                    ]}
                  >
                    {selectedTx.status.toUpperCase()}
                  </Text>
                </View>

                {/* Details Rows */}
                <View style={styles.detailRows}>
                  {selectedTx.phone && (
                    <DetailRow label="Phone" value={selectedTx.phone} />
                  )}
                  {selectedTx.network && (
                    <DetailRow
                      label="Network"
                      value={selectedTx.network.toUpperCase()}
                    />
                  )}
                  <DetailRow
                    label="Date"
                    value={formatDateTime(selectedTx.created_at)}
                  />
                  {selectedTx.vtpass_request_id && (
                    <DetailRow
                      label="Reference"
                      value={selectedTx.vtpass_request_id}
                      mono
                    />
                  )}
                  {selectedTx.paystack_reference && (
                    <DetailRow
                      label="Reference"
                      value={selectedTx.paystack_reference}
                      mono
                    />
                  )}
                </View>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setSelectedTx(null)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.closeBtnText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailRowLabel}>{label}</Text>
      <Text
        style={[styles.detailRowValue, mono && styles.detailRowValueMono]}
        numberOfLines={1}
        ellipsizeMode="middle"
      >
        {value}
      </Text>
    </View>
  );
}

function SkeletonList() {
  return (
    <View style={{ gap: 8, paddingTop: 8 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={styles.skeletonRow}>
          <View style={styles.skeletonIcon} />
          <View style={{ gap: 6, flex: 1 }}>
            <View style={[styles.skeletonLine, { width: "55%" }]} />
            <View style={[styles.skeletonLine, { width: "35%" }]} />
          </View>
          <View style={[styles.skeletonLine, { width: 70 }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    flexGrow: 1,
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
    flex: 1,
  },
  txIconBox: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: "#1A1A1A",
    alignItems: "center",
    justifyContent: "center",
  },
  txIcon: {
    fontSize: 20,
  },
  txLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  txPhone: {
    fontSize: 12,
    color: "#666666",
    marginTop: 1,
  },
  txDate: {
    fontSize: 11,
    color: "#444444",
    marginTop: 1,
  },
  txRight: {
    alignItems: "flex-end",
    gap: 4,
    marginLeft: 8,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  txStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  txStatusText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
  footerLoaderText: {
    color: "#444444",
    fontSize: 13,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#555555",
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#0D0D0D",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#1A1A1A",
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#333333",
    marginBottom: 8,
  },
  detailIconBox: {
    width: 72,
    height: 72,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    marginBottom: 4,
  },
  detailIcon: {
    fontSize: 32,
  },
  detailType: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  detailAmount: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  detailStatusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 4,
  },
  detailStatusText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  detailRows: {
    width: "100%",
    backgroundColor: "#111111",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#1E1E1E",
    marginTop: 4,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#1A1A1A",
  },
  detailRowLabel: {
    fontSize: 13,
    color: "#666666",
    fontWeight: "500",
  },
  detailRowValue: {
    fontSize: 13,
    color: "#FFFFFF",
    fontWeight: "600",
    maxWidth: "60%",
  },
  detailRowValueMono: {
    fontFamily: "monospace",
    fontSize: 11,
    color: "#AAAAAA",
  },
  closeBtn: {
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    height: 48,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  closeBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  skeletonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#0D0D0D",
    borderRadius: 14,
    padding: 14,
  },
  skeletonIcon: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: "#1A1A1A",
  },
  skeletonLine: {
    height: 13,
    borderRadius: 4,
    backgroundColor: "#1A1A1A",
  },
});
