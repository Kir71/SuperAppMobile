import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { useProfileStore } from "../../../store/profileStores";
import { useAuthStore } from "../../../store/authstores";
import { useLeaveStore, API_BASE_URL } from "../../../store/leaveStore";
import { useDirectoryStore } from "../../../store/directoryStores";
import { useNavigation } from "@react-navigation/native";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Leave } from "../../../store/leaveStore";
import { calculateWorkingDaysAPI } from '../../../store/calculateWorkingDays';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../../../../shared/navigation/StackNavigator";
import AppHeader from '../../../../../shared/components/ui/AppHeader';

const RequestLeaveForm: React.FC = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [leaveType, setLeaveType] = useState("");
  const [showLeaveTypeDropdown, setLeaveTypeDropdown] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  const formatDateToDDMMYYYY = (date: Date): string => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const [workingDays, setWorkingDays] = useState<number | null>(null);
  const [calculatingDays, setCalculatingDays] = useState(false);
  const [reason, setReason] = useState("");
  const [address, setAddress] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentPicker, setCurrentPicker] = useState<"start" | "end" | null>(
    null
  );
  const [leaveDuration, setLeaveDuration] = useState("Full Day");
  const [backupPerson, setBackupPerson] = useState("");
  const [showBackupDropdown, setShowBackupDropdown] = useState(false);
  const [backupList, setBackupList] = useState<{ id: number; name: string }[]>(
    []
  );
  const [attachment, setAttachment] = useState<any>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const { user } = useAuthStore();
  const { employee, getCurrentYearBalance, fetchProfile } = useProfileStore();
  const { submitLeave, submitting, fetchLeaves, leaveTypes, fetchLeaveTypes, documentTypes, fetchDocumentTypes } =
    useLeaveStore();
  const { employees, fetchEmployees } = useDirectoryStore();

  type RequestLeaveRouteParams = {
    leave?: Leave;
  };
  const route =
    useRoute<RouteProp<{ params: RequestLeaveRouteParams }, "params">>();

  const currentYearBalance = getCurrentYearBalance();
  const leaveTypesFromAPI = currentYearBalance?.balances_array || [];

  const apiLeaveTypes = leaveTypesFromAPI.map((item) => ({
    id: item.leave_type_id,
    name: item.leave_type_name,
    code: item.leave_type_code,
    balance: item.balance_days,
  }));

  const selectedLeaveTypeDetails = leaveTypes.find(
    (lt) => lt.description === leaveType || lt.code === leaveType
  );
  const requiresMedicalCert =
    selectedLeaveTypeDetails?.requires_medical_cert || false;

  const getDayTypes = () => {
    if (leaveDuration === "Half Day A.M") return ["half_day_am"];
    if (leaveDuration === "Half Day P.M") return ["half_day_pm"];
    return ["full_day"];
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchLeaveTypes();
  }, []);
  useEffect(() => {
    fetchDocumentTypes();
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      setBackupList(
        employees.map((emp) => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
        }))
      );
    }
  }, [employees]);

  // useEffect(() => {
  //   const days = calculateDays();
  //   if (days > 1 && leaveDuration !== "Full Day") {
  //     setLeaveDuration("Full Day");
  //   }
  // }, [startDate, endDate]);

  // const calculateDays = () => {
  //   const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  //   return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  // };

  useEffect(() => {
    const fetchWorkingDays = async () => {

      if (!employee?.employmentInfo?.state_id || !employee?.employmentInfo?.branch_id) {
        //console.log('Missing state_id or branch_id');
        return;
      }

      setCalculatingDays(true);
      try {
        const startDateStr = startDate.toISOString().split("T")[0];
        const endDateStr = endDate.toISOString().split("T")[0];

        const response = await calculateWorkingDaysAPI({
          startDate: startDateStr,
          endDate: endDateStr,
          state_id: employee.employmentInfo.state_id,
          branch_id: employee.employmentInfo.branch_id,
        });

        const isHalfDay = leaveDuration === "Half Day A.M" || leaveDuration === "Half Day P.M";
        setWorkingDays(isHalfDay ? 0.5 : response.data.workingDays);
        //setWorkingDays(response.data.workingDays);

        if (response.data.workingDays > 1 && leaveDuration !== "Full Day") {
          setLeaveDuration("Full Day");
        }
      } catch (error: any) {
        //console.error('Error calculating working days:', error);
        setWorkingDays(null);
      } finally {
        setCalculatingDays(false);
      }
    };

      if (employee?.employmentInfo?.state_id && employee?.employmentInfo?.branch_id) {
      fetchWorkingDays();
    }
  }, [startDate, endDate,leaveDuration, employee?.employmentInfo?.state_id, employee?.employmentInfo?.branch_id]);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "image/*",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];

        const maxSize = 5 * 1024 * 1024;
        if (file.size && file.size > maxSize) {
          Alert.alert(
            "File Too Large",
            "Please select a file smaller than 5MB"
          );
          return;
        }

        setAttachment(file);
        Alert.alert("Success", `File "${file.name}" selected successfully!`);
      }
    } catch (err) {
      //console.error("Error picking document:", err);
      Alert.alert("Error", "Failed to pick document. Please try again.");
    }
  };

  const removeAttachment = () => {
    Alert.alert(
      "Remove Attachment",
      "Are you sure you want to remove this file?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => setAttachment(null),
        },
      ]
    );
  };

  const uploadAttachment = async (): Promise<number | null> => {
    if (!attachment || !user?.userId) {
      //console.log("No attachment or user ID");
      return null;
    }

    try {
      setUploadingFile(true);
      const token = useAuthStore.getState().token;

      if (!token) {
        throw new Error("No authentication token found");
      }
      const medicalClaimType = documentTypes.find(dt => dt.code === "MEDICAL_CLAIM");
      const docType = requiresMedicalCert && medicalClaimType
        ? medicalClaimType.code
        : "OTHERS";

      const uploadUrl = `${API_BASE_URL}/hr/employee/${user.userId}/documents/upload`;
      const formData = new FormData();

      formData.append('document', {
        uri: attachment.uri,
        name: attachment.name,
        type: attachment.mimeType || 'application/pdf',
      } as any);

      formData.append('document_type', docType);
      formData.append('document_no', `LEAVE-${Date.now()}`);
      formData.append('issue_date', new Date().toISOString().split('T')[0]);
      formData.append('expiry_date', '');
      formData.append('notes', `LEAVE-${leaveType}`);
      formData.append('tags', '["leave", "statutory", "verified"]');

      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const responseText = await response.text();

      if (response.status !== 200 && response.status !== 201) {
        let errorMessage = `Upload failed with status ${response.status}`;

        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch {
          errorMessage = responseText.substring(0, 100);
        }
        throw new Error(errorMessage);
      }

      const responseData = JSON.parse(responseText);
      const documentId = responseData.data?.document?.id;

      if (!documentId) {
        throw new Error("No document ID returned from server");
      }

      //console.log("Upload successful. Document ID:", documentId);
      return documentId;
    } catch (error: any) {
      //console.error("Upload error:", error.message);
      throw error;
    } finally {
      setUploadingFile(false);
    }
  };

  const resetForm = () => {
    setLeaveType("");
    setStartDate(new Date());
    setEndDate(new Date());
    setReason("");
    setAddress("");
    setLeaveDuration("Full Day");
    setAttachment(null);
  };

  const handleSubmit = async () => {
    if (!leaveType) {
      Alert.alert("Validation Error", "Please select a leave type");
      return;
    }
    if (!reason.trim()) {
      Alert.alert("Validation Error", "Please provide a reason for leave");
      return;
    }
    if (endDate < startDate) {
      Alert.alert("Validation Error", "End date cannot be before start date");
      return;
    }
    if (requiresMedicalCert && !attachment) {
      Alert.alert(
        "Medical Certificate Required",
        "This leave type requires a medical certificate.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      let documentId: number | null = null;

      if (attachment) {
        try {
          documentId = await uploadAttachment();
        } catch (uploadError: any) {
          if (requiresMedicalCert) {
            Alert.alert(
              "Upload Failed",
              `Upload failed: ${uploadError.message}\n\nMedical certificate is required. Please try again.`,
              [{ text: "OK" }]
            );
            return;
          }

          const continueWithoutAttachment = await new Promise<boolean>(
            (resolve) => {
              Alert.alert(
                "Upload Failed",
                `Failed: ${uploadError.message}\n\nDo you want to continue without attachment?`,
                [
                  {
                    text: "Cancel",
                    style: "cancel",
                    onPress: () => resolve(false),
                  },
                  {
                    text: "Continue",
                    style: "destructive",
                    onPress: () => resolve(true),
                  },
                ],
                { cancelable: false }
              );
            }
          );

          if (!continueWithoutAttachment) {
            return;
          }
          documentId = null;
        }
      }

      const selectedLeaveType = apiLeaveTypes.find((l) => l.name === leaveType);

      if (!selectedLeaveType) {
        Alert.alert("Error", "Invalid leave type selected");
        return;
      }

      const payload: any = {
        employee_id: user?.userId,
        leave_type_id: selectedLeaveType.id,
        leave_type_code: selectedLeaveType.code,
        start_date: startDate.toISOString().split("T")[0],
        end_date: endDate.toISOString().split("T")[0],
        day_types: getDayTypes(),   
        //leave_duration: leaveDuration,
        //leave_days: workingDays,
        leave_reason: reason.trim(),
        leave_address: address.trim(), 
      };

      if (address.trim()) {
        payload.leave_address = address.trim();
      }

      if (documentId) {
        payload.document_id = documentId;
      }

      const token = useAuthStore.getState().token;

      if (!token) {
        Alert.alert("Authentication Error", "Please login again.");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/hr/leave-applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      //console.log("API response:", JSON.stringify(data)); 

      if (!response.ok) {
        throw new Error(data.message || "Leave submission failed");
      }

      if (user?.userId) {
        await fetchLeaves(parseInt(user.userId, 10));
      }

      const successMessage = documentId
        ? "Leave request with attachment submitted successfully!"
        : "Leave request submitted successfully!";

      Alert.alert("Success", successMessage, [
        {
          text: "OK",
          onPress: () => {
            resetForm();
            navigation.navigate("MainTabs", { screen: "Leave" });
          },
        },
      ]);
    } catch (error: any) {
      //console.error("Submission error:", error.message);
      Alert.alert(
        "Submission Failed",
        error.message || "Failed to submit leave request. Please try again."
      );
    }
  };

  const getFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes("pdf")) return "document-text";
    if (mimeType.includes("image")) return "image";
    if (mimeType.includes("word")) return "document";
    return "document-attach";
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader
          title="Request Leave"
          onBack={handleClose}
        />

      <ScrollView style={styles.formContainer}>
        <View style={styles.section}>
          <Text style={styles.label}>Leave Type *</Text>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setLeaveTypeDropdown(!showLeaveTypeDropdown)}
          >
            <Text style={styles.dropdownButtonText}>
              {leaveType || "Select Leave Type"}
            </Text>
            <Ionicons
              name={showLeaveTypeDropdown ? "chevron-up" : "chevron-down"}
              size={20}
              color="#333"
            />
          </TouchableOpacity>
          {showLeaveTypeDropdown && (
            <ScrollView style={styles.dropdownList} nestedScrollEnabled={true}>
              {apiLeaveTypes.map((leave) => (
                <TouchableOpacity
                  key={leave.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setLeaveType(leave.name);
                    setLeaveTypeDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>
                    {leave.name} ({leave.code})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.rowContainer}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Start Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                setCurrentPicker("start");
                setShowCalendar(true);
              }}
            >
              <Ionicons name="calendar-outline" size={20} color="#007AFF" />
              <Text style={styles.dateText}>
                {formatDateToDDMMYYYY(startDate)}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ width: 15 }} />

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>End Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => {
                setCurrentPicker("end");
                setShowCalendar(true);
              }}
            >
              <Ionicons name="calendar-outline" size={20} color="#007AFF" />
              <Text style={styles.dateText}>
                {formatDateToDDMMYYYY(endDate)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {showCalendar && (
          <Modal transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <DateTimePicker
                  value={currentPicker === "start" ? startDate : endDate}
                  mode="date"
                  display={Platform.OS === "android" ? "calendar" : "inline"}
                  minimumDate={
                    currentPicker === "end"
                      ? (() => {
                        const minDate = new Date(startDate);
                        minDate.setHours(0, 0, 0, 0);
                        return minDate;
                      })()
                      : new Date(new Date().getFullYear(), 0, 1)
                  }
                  onChange={(event, selected) => {
                    if (Platform.OS === "android" && event.type === "dismissed") {
                      setShowCalendar(false);
                      return;
                    }

                    if (event.type === "set" && selected) {
                      if (currentPicker === "start") {
                        setStartDate(selected);
                        if (selected > endDate) {
                          setEndDate(selected);
                        }
                      } else {
                        setEndDate(selected);
                      }

                      if (Platform.OS === "android") {
                        setShowCalendar(false);
                      }
                    }
                  }}
                />

                {/* Add confirm/cancel buttons for iOS inline picker */}
                {Platform.OS === "ios" && (
                  <View style={styles.buttonRow}>
                    <TouchableOpacity onPress={() => setShowCalendar(false)}>
                      <Text style={styles.cancelButton}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setShowCalendar(false)}>
                      <Text style={styles.confirmButton}>Confirm</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </Modal>
        )}

        {/* Total Days */}
        {/* <View style={styles.daysCard}>
          <View style={styles.daysLeft}>
            <Text style={styles.daysLabel}>Total Days:</Text>
          </View>

          <View style={styles.daysRight}>
            <Text style={styles.daysValue}>{calculateDays()}</Text>
          </View>
        </View> */}

        <View style={styles.daysCard}>
          <View style={styles.daysLeft}>
            <Text style={styles.daysLabel}>
              {calculatingDays ? "Calculating Days..." : "Working Days:"}
            </Text>
          </View>

          <View style={styles.daysRight}>
            {calculatingDays ? (
              <ActivityIndicator size="small" color="#007AFF" />
            ) : (
              <Text style={styles.daysValue}>
                {workingDays !== null ? workingDays : '-'}
              </Text>
            )}
          </View>
        </View>

        {/* Leave Duration */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Duration *</Text>
          <View style={styles.durationRow}>
            {["Full Day", "Half Day A.M", "Half Day P.M"].map((d) => {
              // Disable half day options if working days > 1
              const isDisabled = workingDays !== null && workingDays > 1 && d !== "Full Day";
              
              return (
                <TouchableOpacity
                  key={d}
                  style={[
                    styles.durationChip,
                    leaveDuration === d && styles.durationChipSelected,
                    isDisabled && styles.durationChipDisabled, 
                  ]}
                  onPress={() => {
                    if (!isDisabled) {
                      setLeaveDuration(d);
                    }
                  }}
                  disabled={isDisabled}
                >
                  <Text
                    style={[
                      styles.durationChipText,
                      leaveDuration === d && styles.durationChipTextSelected,
                      isDisabled && styles.durationChipTextDisabled, 
                    ]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
         
        </View>

        {/* Reason */}
        <View style={styles.section}>
          <Text style={styles.label}>Reason for Leave *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Please provide a reason..."
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Leave Address */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Address (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your address during leave"
            value={address}
            onChangeText={setAddress}
          />
        </View>

        {/* Approver */}
        <View style={styles.section}>
          <Text style={styles.label}>1st Approver</Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: "#f2f2f2", color: "#555" },
            ]}
            value={employee?.basicInfo?.manager_name || "No Manager Assigned"}
            editable={false}
            selectTextOnFocus={false}
          />
        </View>

        {/* Attachment */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Attachment{" "}
            {requiresMedicalCert && <Text style={styles.requiredText}>*</Text>}
            {requiresMedicalCert && (
              <Text style={styles.requiredNote}>
                {" "}
                (Medical Certificate Required)
              </Text>
            )}
          </Text>

          {!attachment ? (
            <View
              style={[
                styles.attachmentContainer,
                requiresMedicalCert && styles.attachmentContainerRequired,
              ]}
            >
              <TouchableOpacity
                style={styles.uploadButton}
                onPress={pickDocument}
              >
                <Ionicons
                  name="cloud-upload-outline"
                  size={32}
                  color={requiresMedicalCert ? "#F44336" : "#007AFF"}
                />
                <Text
                  style={[
                    styles.uploadText,
                    requiresMedicalCert && styles.uploadTextRequired,
                  ]}
                >
                  {requiresMedicalCert
                    ? "Medical Certificate Required - Tap to Upload"
                    : "Tap to browse files"}
                </Text>
                <Text style={styles.uploadSubText}>
                  PDF, Images, Word (Max 5MB)
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.filePreview}>
              <View style={styles.fileInfo}>
                <Ionicons
                  name={getFileIcon(
                    attachment.mimeType || attachment.type || ""
                  )}
                  size={40}
                  color="#007AFF"
                />
                <View style={styles.fileDetails}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {attachment.name}
                  </Text>
                  <Text style={styles.fileSize}>
                    {getFileSize(attachment.size || 0)}
                  </Text>
                  {requiresMedicalCert && (
                    <Text style={styles.certBadge}>✓ Medical Certificate</Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={removeAttachment}
              >
                <Ionicons name="close-circle" size={24} color="#F44336" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            (submitting || uploadingFile) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={submitting || uploadingFile}
        >
          {submitting || uploadingFile ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.submitButtonText}>
                {uploadingFile ? "Uploading..." : "Submitting..."}
              </Text>
            </>
          ) : (
            <>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color="#fff"
              />
              <Text style={styles.submitButtonText}>Submit Request</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  
  formContainer: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  durationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  durationChip: {
    flex: 1,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
    borderColor: "#999",
    alignItems: "center",
  },
  durationChipDisabled: {
    backgroundColor: "#e0e0e0",
    opacity: 0.5,
  },
  durationChipTextDisabled: {
    color: "#999",
  },
  durationNote: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    fontStyle: "italic",
  },

  durationChipSelected: {
    backgroundColor: "#007AFF",
  },
  durationChipText: {
    color: "#333",
    fontSize: 14,
    fontWeight: "500",
  },
  durationChipTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  dropdownButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 15,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownList: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    marginTop: 8,
    overflow: "hidden",
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  dateText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 10,
  },
  daysCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  daysLeft: {
    flex: 1,
  },
  daysRight: {
    minWidth: 120,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: "#f0f8ff",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#007AFF20",
  },
  daysLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffff",
  },
  daysValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007AFF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 12,
    width: "90%",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  textArea: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 100,
  },
  attachmentContainer: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#e0e0e0",
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 15,
  },
  uploadButton: {
    alignItems: "center",
    paddingVertical: 20,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginTop: 10,
  },
  uploadSubText: {
    fontSize: 12,
    color: "#999",
    marginTop: 5,
  },
  filePreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    padding: 15,
  },
  fileInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 12,
    color: "#999",
  },
  removeButton: {
    padding: 5,
  },
  submitButton: {
    flexDirection: "row",
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 75,
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  requiredText: {
    color: "#F44336",
    fontSize: 16,
    fontWeight: "bold",
  },
  requiredNote: {
    fontSize: 12,
    color: "#F44336",
    fontWeight: "600",
  },
  attachmentContainerRequired: {
    borderColor: "#F44336",
    backgroundColor: "#FFF5F5",
  },
  uploadTextRequired: {
    color: "#F44336",
    fontWeight: "700",
  },
  certBadge: {
    fontSize: 11,
    color: "#4CAF50",
    fontWeight: "600",
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    color: '#888',
    fontSize: 16,
  },
  confirmButton: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RequestLeaveForm;