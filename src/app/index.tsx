
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
  addItem,
  deleteItem,
  ItemStatus,
  LostFoundItem,
  subscribeToItems,
  toggleItemStatus,
  updateItem,
} from "../services/itemService";

type FilterOption = "All" | ItemStatus;

export default function HomeScreen() {

  // Cloud data state
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<FilterOption>("All");

  // Modal & Form state
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [contact, setContact] = useState<string>("");
  const [status, setStatus] = useState<ItemStatus>("Lost");
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Subscribe to real-time Firestore updates on mount
  useEffect(() => {
    const unsubscribe = subscribeToItems(
      (data) => {
        setItems(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore Listener Error:", error);
        Alert.alert("Connection Error", "Could not sync with Firebase.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Filtered list based on selected tab
  const filteredItems = useMemo(() => {
    if (filter === "All") return items;
    return items.filter((item) => item.status === filter);
  }, [items, filter]);

  const lostCount = items.filter((i) => i.status === "Lost").length;
  const foundCount = items.filter((i) => i.status === "Found").length;

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setLocation("");
    setContact("");
    setStatus("Lost");
    setModalVisible(true);
  };

  // Function to open the modal for creating a new item

  const openEditModal = (item: LostFoundItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setLocation(item.location);
    setContact(item.contact);
    setStatus(item.status);
    setModalVisible(true);
  };

  // Function to open the modal for editing an existing item

  const handleSave = async () => {
    if (!title.trim() || !location.trim() || !contact.trim()) {
      Alert.alert("Missing Fields", "Please fill in all fields before saving.");
      return;
    }

    try {
      setSubmitting(true);

      if (editingId) {
        await updateItem(editingId, { title, location, contact, status });
      } else {
        await addItem({ title, location, contact, status });
      }

      setModalVisible(false);

    } catch (error) {
      console.error("Save Error:", error);
      Alert.alert("Error", "Failed to save item to Firebase.");
    } finally {
      setSubmitting(false);
    }
  };

  // Function to handle saving the item to Firestore

  const handleToggleStatus = async (item: LostFoundItem) => {
    try {
      await toggleItemStatus(item.id, item.status);
    } catch (error) {
      console.error("Toggle Error:", error);
      Alert.alert("Error", "Could not update status.");
    }
  };

  // Function to toggle status between Lost and Found

  const handleDelete = (item: LostFoundItem) => {
    Alert.alert(
      "Delete Notice",
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteItem(item.id);
            } catch (error) {
              console.error("Delete Error:", error);
              Alert.alert("Error", "Could not delete item.");
            }
          },
        },
      ]
    );
  };

  // Function to handle deleting an item

  const renderItem = ({ item }: { item: LostFoundItem }) => {
    const isLost = item.status === "Lost";

    return (
      <View style={styles.itemCard}>

        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>
            {item.title}
          </Text>

          <View style={[
            styles.statusBadge,
            isLost ? styles.lostBadge : styles.foundBadge
          ]}>
            <Text style={[
              styles.statusText,
              isLost ? styles.lostText : styles.foundText
            ]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color="#64748B" />
          <Text style={styles.itemDetails}>
            {item.location}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="call-outline" size={16} color="#64748B" />
          <Text style={styles.itemDetails}>
            {item.contact}
          </Text>
        </View>

        <View style={styles.itemActions}>

          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => handleToggleStatus(item)}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={15}
              color="#2563EB"
            />
            <Text style={styles.toggleText}>
              {isLost ? "Mark as Found" : "Mark as Lost"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditModal(item)}
          >
            <Ionicons
              name="create-outline"
              size={19}
              color="#475569"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item)}
          >
            <Ionicons
              name="trash-outline"
              size={19}
              color="#DC2626"
            />
          </TouchableOpacity>

        </View>

      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            Campus Lost & Found
          </Text>
          <Text style={styles.headerSubtitle}>
            Live Cloud Sync via Firebase
          </Text>
        </View>

        <TouchableOpacity
          style={styles.postButton}
          onPress={openCreateModal}
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
          <Text style={styles.postButtonText}>
            Post
          </Text>
        </TouchableOpacity>
      </View>

      {/* Summary Statistics */}

      <View style={styles.summaryContainer}>

        <View style={styles.lostSummary}>
          <Text style={styles.lostNumber}>
            {lostCount}
          </Text>
          <Text style={styles.summaryText}>
            Lost Items
          </Text>
        </View>

        <View style={styles.foundSummary}>
          <Text style={styles.foundNumber}>
            {foundCount}
          </Text>
          <Text style={styles.summaryText}>
            Found Items
          </Text>
        </View>

      </View>

      {/* Filter Tabs */}

      <View style={styles.filterContainer}>
        {(["All", "Lost", "Found"] as FilterOption[]).map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.filterButton,
              filter === option && styles.activeFilter,
            ]}
            onPress={() => setFilter(option)}
          >
            <Text
              style={[
                styles.filterText,
                filter === option && styles.activeFilterText,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Items List */}

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2563EB"
          style={styles.loader}
        />
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="cloud-done-outline"
                size={55}
                color="#CBD5E1"
              />
              <Text style={styles.emptyTitle}>
                No items posted yet
              </Text>
              <Text style={styles.emptyText}>
                Tap "+ Post" to add the first notice to Firebase.
              </Text>
            </View>
          }
        />
      )}

      {/* Create / Edit Modal */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalContent}>

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Edit Notice" : "Post New Notice"}
              </Text>

              <TouchableOpacity
                onPress={() => setModalVisible(false)}
              >
                <Ionicons
                  name="close"
                  size={25}
                  color="#64748B"
                />
              </TouchableOpacity>
            </View>

            {/* Status Selection */}

            <Text style={styles.inputLabel}>
              Status
            </Text>

            <View style={styles.statusContainer}>

              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "Lost" && styles.selectedLost,
                ]}
                onPress={() => setStatus("Lost")}
              >
                <Text style={[
                  styles.statusOptionText,
                  status === "Lost" && styles.selectedStatusText,
                ]}>
                  Lost
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "Found" && styles.selectedFound,
                ]}
                onPress={() => setStatus("Found")}
              >
                <Text style={[
                  styles.statusOptionText,
                  status === "Found" && styles.selectedStatusText,
                ]}>
                  Found
                </Text>
              </TouchableOpacity>

            </View>

            {/* Item Name */}

            <Text style={styles.inputLabel}>
              Item Name
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter item name"
              value={title}
              onChangeText={setTitle}
            />

            {/* Location */}

            <Text style={styles.inputLabel}>
              Location
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter location"
              value={location}
              onChangeText={setLocation}
            />

            {/* Contact Number */}

            <Text style={styles.inputLabel}>
              Contact Number
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter contact number"
              value={contact}
              onChangeText={setContact}
              keyboardType="phone-pad"
            />

            {/* Save Button */}

            <TouchableOpacity
              style={[
                styles.saveButton,
                submitting && styles.disabledButton,
              ]}
              onPress={handleSave}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {editingId ? "Update Notice" : "Publish to Cloud"}
                </Text>
              )}
            </TouchableOpacity>

          </View>
        </KeyboardAvoidingView>
      </Modal>

    </SafeAreaView>
  );
}


// Styles

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 15,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
  },

  headerSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },

  postButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  postButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },

  summaryContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 8,
  },

  lostSummary: {
    flex: 1,
    backgroundColor: "#FEF2F2",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginRight: 8,
  },

  foundSummary: {
    flex: 1,
    backgroundColor: "#F0FDF4",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginLeft: 8,
  },

  lostNumber: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#DC2626",
  },

  foundNumber: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#16A34A",
  },

  summaryText: {
    fontSize: 12,
    color: "#475569",
    marginTop: 4,
  },

  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },

  filterButton: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 20,
    marginRight: 9,
  },

  activeFilter: {
    backgroundColor: "#111827",
  },

  filterText: {
    color: "#475569",
    fontSize: 12,
  },

  activeFilterText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  loader: {
    marginTop: 50,
  },

  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 25,
    flexGrow: 1,
  },

  itemCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
  },

  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  itemTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E293B",
    flex: 1,
    marginRight: 8,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },

  lostBadge: {
    backgroundColor: "#FEE2E2",
  },

  foundBadge: {
    backgroundColor: "#DCFCE7",
  },

  statusText: {
    fontSize: 11,
    fontWeight: "bold",
  },

  lostText: {
    color: "#DC2626",
  },

  foundText: {
    color: "#16A34A",
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 7,
  },

  itemDetails: {
    color: "#64748B",
    fontSize: 12,
    marginLeft: 7,
  },

  itemActions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },

  toggleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    padding: 9,
    borderRadius: 8,
    marginRight: 8,
    justifyContent: "center",
  },

  toggleText: {
    color: "#2563EB",
    fontSize: 11,
    fontWeight: "bold",
    marginLeft: 5,
  },

  editButton: {
    backgroundColor: "#F1F5F9",
    padding: 9,
    borderRadius: 8,
    marginRight: 8,
  },

  deleteButton: {
    backgroundColor: "#FEF2F2",
    padding: 9,
    borderRadius: 8,
  },

  emptyContainer: {
    alignItems: "center",
    marginTop: 80,
    paddingHorizontal: 20,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#475569",
    marginTop: 15,
  },

  emptyText: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 8,
    textAlign: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },

  modalContent: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    paddingBottom: 30,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1E293B",
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#475569",
    marginTop: 12,
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 13,
    fontSize: 13,
    color: "#1E293B",
  },

  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  statusOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    marginRight: 8,
  },

  selectedLost: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },

  selectedFound: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },

  statusOptionText: {
    color: "#475569",
    fontWeight: "bold",
    fontSize: 12,
  },

  selectedStatusText: {
    color: "#FFFFFF",
  },

  saveButton: {
    backgroundColor: "#2563EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 24,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },

  disabledButton: {
    opacity: 0.6,
  },

});
