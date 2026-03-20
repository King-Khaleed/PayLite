import { supabase } from "@/lib/supabase";
import { formatCurrency } from "@/lib/utils";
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

import { SafeAreaView } from "react-native-safe-area-context";

export default function Account() {
  const { profile, wallet, clearAll } = useAppStore();
  const [logoutModal, setLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await supabase.auth.signOut();
      clearAll();
      router.replace("/onboarding");
    } finally {
      setLoggingOut(false);
      setLogoutModal(false);
    }
  };

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : "PL";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>Account</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profile?.full_name ?? "—"}</Text>
            <Text style={styles.profilePhone}>{profile?.phone ?? "—"}</Text>
          </View>
          <View style={styles.profileBadge}>
            <Text style={styles.profileBadgeText}>Active</Text>
          </View>
        </View>

        {/* Wallet Summary */}
        <View style={styles.walletCard}>
          <Text style={styles.walletLabel}>Wallet Balance</Text>
          <Text style={styles.walletBalance}>
            {formatCurrency(wallet?.balance ?? 0)}
          </Text>
          <TouchableOpacity
            style={styles.fundBtn}
            onPress={() => router.push("/fund-wallet")}
            activeOpacity={0.85}
          >
            <Text style={styles.fundBtnText}>+ Fund Wallet</Text>
          </TouchableOpacity>
        </View>

        {/* Menu */}
        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Quick Actions</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="📞"
              label="Buy Airtime"
              onPress={() => router.push("/airtime")}
            />
            <MenuItem
              icon="📶"
              label="Buy Data"
              onPress={() => router.push("/data")}
            />
            <MenuItem
              icon="📋"
              label="Transaction History"
              onPress={() => router.push("/(tabs)/transactions")}
              last
            />
          </View>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Support</Text>
          <View style={styles.menuGroup}>
            <MenuItem icon="ℹ️" label="App Version" value="1.0.0" noChevron />
            <MenuItem
              icon="🔒"
              label="Privacy Policy"
              onPress={() => {}}
              last
            />
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => setLogoutModal(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={logoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalIcon}>🚪</Text>
            <Text style={styles.modalTitle}>Log Out?</Text>
            <Text style={styles.modalMessage}>
              You will be returned to the login screen. Your wallet and data are
              safe.
            </Text>
            <TouchableOpacity
              style={styles.modalConfirmBtn}
              onPress={handleLogout}
              disabled={loggingOut}
              activeOpacity={0.85}
            >
              {loggingOut ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.modalConfirmText}>Yes, Log Out</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setLogoutModal(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function MenuItem({
  icon,
  label,
  value,
  onPress,
  last = false,
  noChevron = false,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  last?: boolean;
  noChevron?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.menuItem, last && styles.menuItemLast]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={styles.menuItemLeft}>
        <Text style={styles.menuItemIcon}>{icon}</Text>
        <Text style={styles.menuItemLabel}>{label}</Text>
      </View>
      {value ? (
        <Text style={styles.menuItemValue}>{value}</Text>
      ) : !noChevron ? (
        <Text style={styles.chevron}>›</Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  scroll: {
    paddingHorizontal: 24,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0D0D0D",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#1A1A1A",
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#F5C518",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#000000",
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  profileName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  profilePhone: {
    fontSize: 13,
    color: "#666666",
  },
  profileBadge: {
    backgroundColor: "#22C55E22",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  profileBadgeText: {
    fontSize: 11,
    color: "#22C55E",
    fontWeight: "700",
  },
  walletCard: {
    backgroundColor: "#0F0F00",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "#F5C51830",
    gap: 8,
    marginTop: 12,
  },
  walletLabel: {
    fontSize: 12,
    color: "#888888",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  walletBalance: {
    fontSize: 28,
    fontWeight: "800",
    color: "#F5C518",
    letterSpacing: -0.5,
  },
  fundBtn: {
    backgroundColor: "#F5C518",
    borderRadius: 10,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  fundBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000000",
  },
  menuSection: {
    marginTop: 24,
    gap: 10,
  },
  menuSectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#555555",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    paddingLeft: 4,
  },
  menuGroup: {
    backgroundColor: "#0D0D0D",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1A1A1A",
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#1A1A1A",
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuItemIcon: {
    fontSize: 18,
  },
  menuItemLabel: {
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  menuItemValue: {
    fontSize: 13,
    color: "#555555",
  },
  chevron: {
    fontSize: 20,
    color: "#444444",
    fontWeight: "300",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#1A0000",
    borderRadius: 14,
    height: 52,
    marginTop: 24,
    borderWidth: 1,
    borderColor: "#EF444430",
  },
  logoutIcon: {
    fontSize: 18,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#EF4444",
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
  modalIcon: {
    fontSize: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalMessage: {
    fontSize: 14,
    color: "#888888",
    textAlign: "center",
    lineHeight: 22,
  },
  modalConfirmBtn: {
    backgroundColor: "#EF4444",
    borderRadius: 12,
    height: 48,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  modalConfirmText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalCancelBtn: {
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    height: 48,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#AAAAAA",
  },
});
