import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,Platform,Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useProfileStore } from "../../../store/profileStores";


// Define Props interface - what data this component receives
interface RequestLeaveFormProps {
  onClose: () => void;  // Function to close the form
  onSubmit: (leaveData: LeaveFormData) => void;  // Function when form is submitted
}

// Define what data the form collects
export interface LeaveFormData {
  leaveType: string;
  startDate: Date;
  endDate: Date;
  leaveDuration: string;
  reason: string;
}

const RequestLeaveForm: React.FC<RequestLeaveFormProps> = ({ onClose, onSubmit }) => {
  // Form states
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [address, setAddress] = useState('');
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [leaveDuration, setLeaveDuration] = useState("Full Day");
  const [showDropdown, setShowDropdown] = useState(false);
  const [backupPerson, setBackupPerson] = useState('');
  const [showBackupDropdown, setShowBackupDropdown] = useState(false);

  const [approver] = useState("HR Manager"); 
  const backupList = ["Aiman", "Farah", "Syafiq", "Lily"];
  const [attachment, setAttachment] = useState<{ name: string } | null>(null);
  const handlePickFile = () => {
    Alert.alert("Attachment", "File picker will be implemented later.");
  };

  const { employee, getCurrentYearBalance } = useProfileStore();

  const currentYearBalance = getCurrentYearBalance();
  const leaveTypesFromAPI = currentYearBalance?.balances_array || [];

  const apiLeaveTypes = leaveTypesFromAPI.map((item) => ({
    id: item.leave_type_id,
    name: item.leave_type_name,
    balance: item.balance_days,
  }));

  const calculateDays = () => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleSubmit = () => {
    // Validation
    if (!leaveType) {
      Alert.alert('Error', 'Please select a leave type');
      return;
    }
    if (!reason.trim()) {
      Alert.alert('Error', 'Please provide a reason');
      return;
    }
    if (endDate < startDate) {
      Alert.alert('Error', 'End date cannot be before start date');
      return;
    }

    // Prepare data to send back
    const leaveData: LeaveFormData = {
      leaveType,
      startDate,
      endDate,
      leaveDuration,
      reason,
    };

    // Call parent's onSubmit function
    onSubmit(leaveData);

    // Reset form
    setLeaveType('');
    setReason('');
    setStartDate(new Date());
    setEndDate(new Date());
    setLeaveDuration("Full Day");
  };

  const onStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartDate(selectedDate);
      if (selectedDate > endDate) {
        setEndDate(selectedDate);
      }
    }
  };

  const onEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Request Leave</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.formContainer}>
        {/* Leave Type Dropdown */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Type *</Text>

          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowDropdown(!showDropdown)}
          >
            <Text style={styles.dropdownButtonText}>
              {leaveType || "Select Leave Type"}
            </Text>
            <Ionicons 
              name={showDropdown ? "chevron-up" : "chevron-down"} 
              size={20} 
              color="#333" 
            />
          </TouchableOpacity>

          {showDropdown && (
            <View style={styles.dropdownList}>
              {apiLeaveTypes.map((leave) => (
                <TouchableOpacity
                  key={leave.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setLeaveType(leave.name); // store selected leave
                    setShowDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>
                    {leave.name} ({leave.balance} days left)
                  </Text>
                </TouchableOpacity>
              ))}

            </View>
          )}
        </View>

        {/* Date Selection */}
        <View style={styles.rowContainer}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Start Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowStartPicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#007AFF" />
              <Text style={styles.dateText}>
                {startDate.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
            </TouchableOpacity>

            {showStartPicker && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display={Platform.OS === 'android' ? 'calendar' : 'spinner'}
                onChange={(event, selectedDate) => {
                  setShowStartPicker(false); // close picker after selection
                  if (selectedDate) {
                    setStartDate(selectedDate);
                    if (selectedDate > endDate) {
                      setEndDate(selectedDate);
                    }
                  }
                }}
              />
            )}
          </View>

          <View style={{ width: 15 }} />

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>End Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEndPicker(true)}
            >
              <Ionicons name="calendar-outline" size={20} color="#007AFF" />
              <Text style={styles.dateText}>
                {endDate.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {showEndPicker && (
      <DateTimePicker
        value={endDate}
        mode="date"
        display={Platform.OS === 'android' ? 'calendar' : 'spinner'}
        onChange={(event, selectedDate) => {
          setShowEndPicker(false); // close picker after selection
          if (selectedDate) setEndDate(selectedDate);
        }}
      />
    )}

        {showEndPicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={onEndDateChange}
          />
        )}

        {/* Days Count */}
        <View style={styles.daysContainer}>
          <Text style={styles.daysLabel}>Total Days:</Text>
          <Text style={styles.daysValue}>{calculateDays()}</Text>
        </View>

        {/* Leave Duration */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Duration *</Text>
          <View style={styles.durationRow}>
            {["Full Day", "Half Day A.M", "Half Day P.M"].map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.durationChip,
                  leaveDuration === d && styles.durationChipSelected,
                ]}
                onPress={() => setLeaveDuration(d)}
              >
                <Text
                  style={[
                    styles.durationChipText,
                    leaveDuration === d && styles.durationChipTextSelected,
                  ]}
                >
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reason */}
        <View style={styles.section}>
          <Text style={styles.label}>Reason for Leave*</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Please provide a reason for your leave..."
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Leave Address */}
        <View style={styles.section}>
          <Text style={styles.label}>Leave Address</Text>
          <TextInput
            style={styles.textArea}
            placeholder=""
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={1}
            textAlignVertical="top"
          />
        </View>

        {/* Backup Person Dropdown */}
        <View style={styles.section}>
          <Text style={styles.label}>Backup Person*</Text>

          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowBackupDropdown(!showBackupDropdown)}
          >
            <Text style={styles.dropdownButtonText}>
              {backupPerson || "Select Backup Person"}
            </Text>
            <Ionicons 
              name={showBackupDropdown ? "chevron-up" : "chevron-down"} 
              size={20} 
              color="#333" 
            />
          </TouchableOpacity>

          {showBackupDropdown && (
            <View style={styles.dropdownList}>
              {backupList.map((person) => (
                <TouchableOpacity
                  key={person}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setBackupPerson(person);
                    setShowBackupDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{person}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Approver (Read-only) */}
        <View style={styles.section}>
          <Text style={styles.label}>Approver</Text>

          <View style={styles.readonlyBox}>
            <Text style={styles.readonlyText}>{approver}</Text>
          </View>
        </View>

        {/* Attachment */}
        <View style={styles.section}>
          <Text style={styles.label}>Attachment</Text>

          <TouchableOpacity style={styles.attachmentButton} onPress={handlePickFile}>
            <Ionicons name="attach" size={20} color="#007AFF" />
            <Text style={styles.attachmentText}>Upload File</Text>
          </TouchableOpacity>

          {attachment && (
            <Text style={styles.attachmentFileName}>{attachment.name}</Text>
          )}
        </View>


        {/* Submit Button */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit Request</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E3A8A',
    padding: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffff',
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
    fontWeight: '600',
    color: '#333',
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
    alignItems: "center",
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  daysLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  daysValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 100,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  readonlyBox: {
    backgroundColor: "#f0f0f0",
    borderWidth: 1,
    borderColor: "#dcdcdc",
    borderRadius: 10,
    padding: 15,
  },

  readonlyText: {
    fontSize: 16,
    color: "#444",
  },

  attachmentButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },

  attachmentText: {
    fontSize: 16,
    color: "#007AFF",
    marginLeft: 8,
    fontWeight: "500",
  },

  attachmentFileName: {
    marginTop: 8,
    fontSize: 14,
    color: "#333",
    fontStyle: "italic",
  }
});

export default RequestLeaveForm;